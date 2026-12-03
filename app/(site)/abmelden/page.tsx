import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { AuthShell } from "@/components/site/auth-shell";
import { LinkButton } from "@/components/ui/button";
import { getCurrentTester } from "@/lib/auth/session";
import { verifyUnsubscribeToken } from "@/lib/auth/tokens";
import { db, schema } from "@/lib/db";
import { UnsubscribeForm } from "./unsubscribe-form";

export const metadata: Metadata = { title: "Austragen", robots: { index: false } };

export default async function UnsubscribePage({ searchParams }: PageProps<"/abmelden">) {
  const { token } = await searchParams;
  const tokenValue = typeof token === "string" ? token : null;

  let tester: { firstName: string; status: string } | null = null;
  if (tokenValue) {
    const data = await verifyUnsubscribeToken(tokenValue);
    if (data) {
      tester =
        (await db.query.testers.findFirst({
          where: eq(schema.testers.id, data.testerId),
          columns: { firstName: true, status: true },
        })) ?? null;
    }
  } else {
    tester = await getCurrentTester();
  }

  if (!tester) {
    return (
      <AuthShell
        title="Austragen"
        subtitle={tokenValue ? "Der Link funktioniert leider nicht." : "Log dich ein, dann kannst du dich austragen."}
      >
        <LinkButton href="/anmelden?weiter=/abmelden" className="w-full">
          Einloggen
        </LinkButton>
      </AuthShell>
    );
  }

  if (tester.status !== "active") {
    return (
      <AuthShell title="Du bist ausgetragen">
        <p className="text-ink-soft">
          Hallo {tester.firstName}, du bekommst keine Pakete und keine E-Mails mehr. Wenn du dich wieder eintragen willst, log dich ein.
        </p>
        <LinkButton href="/konto" variant="secondary" className="mt-5">
          Zu meinem Konto
        </LinkButton>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Austragen">
      <UnsubscribeForm token={tokenValue} firstName={tester.firstName} />
    </AuthShell>
  );
}
