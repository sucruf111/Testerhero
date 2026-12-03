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
 * Das Konto ist bewusst klein gehalten: Tester sehen nur, ob sie angemeldet sind, und ihre Adresse.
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
      {params.willkommen && (
        <Alert tone="success" title="Schön, dass du dabei bist.">
          Wir haben dir eine E-Mail geschickt. Bitte klick auf den Link darin. Erst dann können wir dir Pakete schicken.
        </Alert>
      )}
      {params.passwort && <Alert tone="success">Dein neues Passwort ist gespeichert.</Alert>}
      {params.reaktiviert && <Alert tone="success">Du bist wieder angemeldet.</Alert>}
      {params.abgemeldet && <Alert tone="success">Du bist abgemeldet. Du bekommst keine Pakete und keine E-Mails mehr.</Alert>}

      {tester.status === "active" && !verified && <ResendVerification email={tester.email} />}

      {tester.status === "blocked" && (
        <Alert tone="error">Dein Konto ist gesperrt. Du bekommst gerade keine Pakete.</Alert>
      )}

      {tester.status === "active" && (
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <CircleCheck className="mt-0.5 size-6 shrink-0 text-emerald-600" aria-hidden />
              <div>
                <h2 className="font-display text-lg font-bold">{verified ? "Du bist angemeldet" : "Fast geschafft"}</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                  {verified
                    ? "Wir verlosen Überraschungspakete unter allen, die angemeldet sind. Wenn du eins bekommst, schreiben wir dir eine E-Mail. Mehr musst du nicht tun."
                    : "Bitte bestätige noch deine E-Mail-Adresse. Danach bist du bei jeder Verlosung dabei."}
                </p>
              </div>
            </div>
            <form action={unsubscribeSelfAction} className="shrink-0">
              <SubmitButton
                variant="secondary"
                size="sm"
                confirm="Willst du dich wirklich abmelden? Du bekommst dann keine Pakete und keine E-Mails mehr."
              >
                Abmelden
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
                <h2 className="font-display text-lg font-bold">Du bist abgemeldet</h2>
                <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">
                  Du bekommst keine Pakete und keine E-Mails von uns. Du kannst dich jederzeit wieder anmelden.
                </p>
              </div>
            </div>
            <form action={reactivateAction} className="shrink-0">
              <SubmitButton size="sm">Wieder anmelden</SubmitButton>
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
