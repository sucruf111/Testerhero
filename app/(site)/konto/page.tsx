import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, CirclePause, MapPin } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { Alert } from "@/components/ui/form";
import { Card } from "@/components/ui/misc";
import { SubmitButton } from "@/components/ui/submit-button";
import { reactivateAction, unsubscribeSelfAction } from "@/lib/actions/tester";
import { requireTester } from "@/lib/auth/session";
import { COUNTRIES } from "@/lib/constants";
import { ResendVerification } from "./resend-verification";

export const metadata: Metadata = { title: "Mein Konto" };

/**
 * Das Konto ist bewusst klein gehalten: Tester sehen nur, ob sie eingetragen sind, und ihre Adresse.
 * Was in einem Paket ist, steht hier nie – das ist die Überraschung.
 */
export default async function KontoPage({ searchParams }: PageProps<"/konto">) {
  const tester = await requireTester("/konto");
  const params = await searchParams;
  const verified = Boolean(tester.emailVerifiedAt);

  const address = [
    `${tester.firstName} ${tester.lastName}`,
    tester.street,
    tester.addressExtra,
    `${tester.postalCode} ${tester.city}`,
    COUNTRIES[tester.country] ?? tester.country,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-5">
      {params.passwort && <Alert tone="success">Dein neues Passwort ist gespeichert.</Alert>}
      {params.reaktiviert && <Alert tone="success">Wieder eingetragen.</Alert>}
      {params.abgemeldet && <Alert tone="success">Ausgetragen. Du bekommst keine Pakete und keine E-Mails mehr.</Alert>}

      {/* Der einzige Hinweis, solange die E-Mail-Adresse nicht bestätigt ist */}
      {tester.status === "active" && !verified && (
        <ResendVerification email={tester.email} welcome={Boolean(params.willkommen)} />
      )}

      {tester.status === "blocked" && (
        <Alert tone="error">Dein Konto ist gesperrt. Du bekommst gerade keine Pakete.</Alert>
      )}

      {tester.status === "active" && verified && (
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <CircleCheck className="mt-0.5 size-6 shrink-0 text-emerald-600" aria-hidden />
              <div>
                <h2 className="font-display text-lg font-bold">Du bist eingetragen</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                  Du musst nichts weiter tun. Mit etwas Glück bekommst du irgendwann ein Paket, dann schreiben wir dir eine E-Mail.
                </p>
              </div>
            </div>
            <form action={unsubscribeSelfAction} className="shrink-0">
              <SubmitButton
                variant="secondary"
                size="sm"
                confirm="Willst du dich wirklich austragen? Du bekommst keine Pakete und keine E-Mails mehr."
              >
                Austragen
              </SubmitButton>
            </form>
          </div>
        </Card>
      )}

      {tester.status === "unsubscribed" && (
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <CirclePause className="mt-0.5 size-6 shrink-0 text-muted" aria-hidden />
              <div>
                <h2 className="font-display text-lg font-bold">Du bist ausgetragen</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                  Du bekommst keine Pakete und keine E-Mails mehr. Du kannst dich jederzeit wieder eintragen.
                </p>
              </div>
            </div>
            <form action={reactivateAction} className="shrink-0">
              <SubmitButton size="sm">Wieder eintragen</SubmitButton>
            </form>
          </div>
        </Card>
      )}

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 size-6 shrink-0 text-coral-500" aria-hidden />
            <div>
              <h2 className="font-display text-lg font-bold">Deine Lieferadresse</h2>
              <address className="mt-1 text-[15px] leading-relaxed text-ink-soft not-italic">
                {address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
          </div>
          <Link href="/konto/profil" className={buttonClass("secondary", "sm", "shrink-0")}>
            Adresse ändern
          </Link>
        </div>
      </Card>

      <p className="text-sm text-muted">Was in einem Paket ist, verraten wir vorher nicht. Du siehst es erst beim Auspacken.</p>
    </div>
  );
}
