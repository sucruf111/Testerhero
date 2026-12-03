import { Check } from "lucide-react";
import { StickyCta } from "@/components/fomo/sticky-cta";
import { Story } from "@/components/story/story";
import { LinkButton } from "@/components/ui/button";
import { Alert } from "@/components/ui/form";
import { getCurrentTester } from "@/lib/auth/session";
import { getSettings } from "@/lib/claims";
import { plural } from "@/lib/format";
import { getPublicStats } from "@/lib/public-stats";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const [tester, settings, stats, params] = await Promise.all([
    getCurrentTester(),
    getSettings(),
    getPublicStats(),
    searchParams,
  ]);

  const pakete = plural(settings.maxClaimsPerWindow, "Paket", "Pakete");
  const tage = plural(settings.claimWindowDays, "Tag", "Tagen");

  const rules = [
    "Wer ein Paket bekommt, entscheidet der Zufall. Es gibt keinen Anspruch darauf und keinen festen Zeitpunkt.",
    "Was im Paket ist, darfst du behalten. Du musst nichts bewerten, nichts ausfüllen und nichts zurückschicken.",
    "Eintragen kannst du dich ab 18 Jahren. Wir liefern nach Deutschland, Österreich und in die Schweiz.",
    "Du kannst dich jederzeit austragen. Danach bekommst du keine Pakete und keine E-Mails mehr.",
  ];

  const faqs = [
    {
      q: "Ist TesterHero wirklich kostenlos?",
      a: "Ja, 100 % kostenlos. Du zahlst nichts für das Produkt und nichts für den Versand. Es gibt kein Abo, und wir fragen nie nach Bank- oder Zahlungsdaten.",
    },
    {
      q: "Bekomme ich auf jeden Fall ein Paket?",
      a: `Nein. Der Zufall entscheidet, ob und wann du ein Paket bekommst. Es kann sein, dass lange oder nie eins kommt. Pro Person gibt es höchstens ${pakete} in ${tage}. Jedes Produkt geht pro Adresse nur an eine Person und nie zweimal an dich.`,
    },
    {
      q: "Was ist in den Paketen?",
      a: "Neue Produkte aus Bereichen wie Haushalt, Garten, Gesundheit, Pflege oder Sport. Vorher verraten wir nicht, was drin ist. Ist ein Paket für dich vorgesehen, schreiben wir dir eine E-Mail. Eine zweite kommt beim Versand, ohne Sendungsnummer.",
    },
    {
      q: "Woher kommen die Produkte?",
      a: "Von Herstellern und Händlern, mit denen wir zusammenarbeiten. Sie geben uns die Produkte. Dich kostet das nichts.",
    },
    {
      q: "Bekomme ich auch Erotikprodukte?",
      a: "Nur wenn du das ausdrücklich willst. Beim Eintragen oder später im Konto kannst du dafür einen Haken setzen. Gemeint sind Produkte wie Gleitgel oder Massageöl. Ohne Haken bekommst du nie so ein Paket.",
    },
    {
      q: "Was passiert mit meiner Adresse?",
      a: "Wir nutzen deine Lieferadresse nur für den Versand der Pakete. Wir verkaufen sie nicht und geben sie nicht für Werbung weiter.",
    },
    {
      q: "Wie trage ich mich wieder aus?",
      a: "Jederzeit im Konto oder über den Link in unseren E-Mails zu Paketen. Danach schicken wir dir keine Pakete und keine E-Mails mehr. Dein Konto bleibt für später bestehen. Ganz löschen kannst du es unter „Meine Daten“.",
    },
  ];

  // Nur ehrliche Aussagen: Die Fragen gibt es auch als strukturierte Daten für Suchmaschinen
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      {params.konto === "geloescht" && (
        <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
          <Alert tone="success">Dein Konto und alle deine Daten sind gelöscht.</Alert>
        </div>
      )}

      <Story loggedIn={Boolean(tester)} freeSlots={stats.freeSlots} />

      {/* Das Wichtigste + Fragen */}
      <section id="fragen" className="mx-auto mt-14 grid max-w-6xl scroll-mt-20 gap-8 px-4 sm:px-6 lg:grid-cols-[22rem_1fr]">
        <div id="regeln" className="self-start rounded-2xl bg-ink p-6 text-white">
          <h2 className="font-display text-xl font-bold">Das Wichtigste</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-white/80">
            {rules.map((r) => (
              <li key={r} className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-coral-400" />
                {r}
              </li>
            ))}
          </ul>
          {!tester && (
            <LinkButton href="/registrieren" className="mt-6 w-full">
              100 % kostenlos eintragen
            </LinkButton>
          )}
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Fragen und Antworten</h2>
          <div className="mt-5 divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-xl leading-none text-muted transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {!tester && <StickyCta freeSlots={stats.freeSlots} />}
    </>
  );
}
