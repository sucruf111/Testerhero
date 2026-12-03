"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { db, schema } from "@/lib/db";
import { sendVerificationEmail } from "@/lib/auth/flows";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { endTesterSession, getCurrentTester, requireTester } from "@/lib/auth/session";
import { verifyUnsubscribeToken } from "@/lib/auth/tokens";
import { addressKey } from "@/lib/address";
import { distribute } from "@/lib/claims";
import { unsubscribeTester } from "@/lib/unsubscribe";
import { addressSchema, emailSchema, fieldErrorsOf, formValues, passwordSchema, type FormState } from "@/lib/validation";

/* ───────────── Profil ───────────── */

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const tester = await requireTester();
  const values = formValues(formData, ["interests"]);
  const parsed = addressSchema.safeParse(values);
  const email = emailSchema.safeParse(values.email);
  if (!parsed.success || !email.success) {
    return {
      error: "Bitte schau dir die markierten Felder noch mal an.",
      fieldErrors: {
        ...(parsed.success ? {} : fieldErrorsOf(parsed.error)),
        ...(email.success ? {} : { email: ["Bitte gib eine gültige E-Mail-Adresse ein."] }),
      },
      values,
    };
  }

  const emailChanged = email.data !== tester.email;
  if (emailChanged) {
    const taken = await db.query.testers.findFirst({
      where: eq(schema.testers.email, email.data),
      columns: { id: true },
    });
    if (taken) {
      return { fieldErrors: { email: ["Diese E-Mail-Adresse wird schon für ein anderes Konto benutzt."] }, values };
    }
  }

  const [updated] = await db
    .update(schema.testers)
    .set({
      ...parsed.data,
      addressKey: addressKey(parsed.data.street, parsed.data.postalCode, parsed.data.country),
      email: email.data,
      ...(emailChanged ? { emailVerifiedAt: null } : {}),
    })
    .where(eq(schema.testers.id, tester.id))
    .returning();

  if (emailChanged) await sendVerificationEmail(updated);

  revalidatePath("/konto", "layout");
  return {
    ok: true,
    message: emailChanged
      ? "Gespeichert. Wir haben dir einen Link an die neue E-Mail-Adresse geschickt. Bitte klick ihn an."
      : "Gespeichert.",
  };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const tester = await requireTester();
  const current = String(formData.get("currentPassword") ?? "");
  if (!(await verifyPassword(current, tester.passwordHash))) {
    return { fieldErrors: { currentPassword: ["Das aktuelle Passwort stimmt nicht."] } };
  }
  const next = passwordSchema.safeParse(formData.get("newPassword"));
  if (!next.success) return { fieldErrors: { newPassword: next.error.issues.map((i) => i.message) } };
  await db
    .update(schema.testers)
    .set({ passwordHash: await hashPassword(next.data) })
    .where(eq(schema.testers.id, tester.id));
  return { ok: true, message: "Dein Passwort ist geändert." };
}

/* ───────────── Abmelden / Reaktivieren / Löschen ───────────── */

/** Abmeldung über den Link aus einer E-Mail (ohne Login) oder eingeloggt */
export async function unsubscribeAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const token = formData.get("token");
  let testerId: string | null = null;

  if (typeof token === "string" && token) {
    testerId = (await verifyUnsubscribeToken(token))?.testerId ?? null;
  } else {
    testerId = (await getCurrentTester())?.id ?? null;
  }
  if (!testerId) {
    return { error: "Der Link funktioniert leider nicht. Melde dich an, dann kannst du dich im Profil abmelden." };
  }

  // bewusst kein revalidatePath: die Seite soll die Bestätigung zeigen statt neu zu rendern
  await unsubscribeTester(testerId);
  after(() => distribute());
  return { ok: true, message: "Erledigt. Du bist abgemeldet und bekommst keine Pakete und keine E-Mails mehr von uns." };
}

/** Abmelden direkt im Konto */
export async function unsubscribeSelfAction() {
  const tester = await requireTester();
  await unsubscribeTester(tester.id);
  after(() => distribute());
  revalidatePath("/konto", "layout");
  redirect("/konto?abgemeldet=1");
}

export async function reactivateAction() {
  const tester = await requireTester();
  if (tester.status === "unsubscribed") {
    await db
      .update(schema.testers)
      .set({ status: "active", unsubscribedAt: null })
      .where(eq(schema.testers.id, tester.id));
    after(() => distribute());
  }
  revalidatePath("/konto", "layout");
  redirect("/konto?reaktiviert=1");
}

export async function deleteAccountAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const tester = await requireTester();
  const password = String(formData.get("password") ?? "");
  if (!(await verifyPassword(password, tester.passwordHash))) {
    return { fieldErrors: { password: ["Das Passwort stimmt nicht."] } };
  }
  await db.delete(schema.testers).where(eq(schema.testers.id, tester.id));
  await endTesterSession();
  after(() => distribute());
  redirect("/?konto=geloescht");
}

/* ───────────── Erotikprodukte (freiwillig, ab 18) ───────────── */

export async function updateAdultPreferenceAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const tester = await requireTester();
  const optIn = formData.get("adultOptIn") === "on";
  const confirmsAge = formData.get("adult") === "on";

  if (optIn && !tester.ageConfirmedAt && !confirmsAge) {
    return {
      fieldErrors: { adult: ["Bitte bestätige, dass du mindestens 18 Jahre alt bist."] },
      values: { adultOptIn: "on" },
    };
  }

  await db
    .update(schema.testers)
    .set({
      adultOptIn: optIn,
      ...(confirmsAge && !tester.ageConfirmedAt ? { ageConfirmedAt: new Date() } : {}),
    })
    .where(eq(schema.testers.id, tester.id));

  // Wer neu zustimmt, kann sofort für freie Plätze ausgelost werden
  if (optIn) after(() => distribute());

  revalidatePath("/konto", "layout");
  return {
    ok: true,
    message: optIn
      ? "Gespeichert. Du kannst jetzt auch Erotikprodukte bekommen."
      : "Gespeichert. Du bekommst keine Erotikprodukte.",
  };
}
