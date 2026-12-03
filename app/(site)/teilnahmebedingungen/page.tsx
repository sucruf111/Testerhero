import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { getSettings } from "@/lib/claims";
import { plural } from "@/lib/format";

export const metadata: Metadata = { title: "Teilnahmebedingungen" };

export default async function TeilnahmebedingungenPage() {
  const settings = await getSettings();
  return (
    <LegalPage title="Teilnahmebedingungen">
      <section>
        <h2>1. Wer mitmachen kann</h2>
        <p>
          Mitmachen kann jede Person ab 18 Jahren mit einer Lieferadresse in Deutschland, Österreich oder der Schweiz. Die Teilnahme ist
          kostenlos. Pro Person ist nur ein Konto erlaubt.
        </p>
      </section>
      <section>
        <h2>2. Wie die Pakete verteilt werden</h2>
        <p>
          Wir verteilen Pakete per Zufall an Personen, die eingetragen sind und ihre E-Mail-Adresse bestätigt haben. Feste Termine gibt es nicht. Es gibt keinen Anspruch auf ein Paket, auf ein bestimmtes Produkt oder auf einen bestimmten Zeitpunkt.
        </p>
        <ul>
          <li>
            Pro Person gibt es höchstens {plural(settings.maxClaimsPerWindow, "Paket", "Pakete")} in{" "}
            {plural(settings.claimWindowDays, "Tag", "Tagen")}.
          </li>
          <li>Niemand bekommt dasselbe Produkt zweimal. Das gilt auch für Personen mit derselben Adresse.</li>
          <li>
            Erotikprodukte bekommst du nur, wenn du bestätigt hast, mindestens 18 Jahre alt zu sein, und sie im Konto ausdrücklich
            erlaubst. Diese Erlaubnis kannst du jederzeit zurücknehmen.
          </li>
        </ul>
      </section>
      <section>
        <h2>3. Das Paket</h2>
        <p>
          Was im Paket ist, erfährst du erst beim Auspacken. Das Produkt darfst du behalten. Produkt und Versand sind für dich kostenlos. Du
          musst nichts zurückschicken und nichts bewerten.
        </p>
      </section>
      <section>
        <h2>4. Austragen</h2>
        <p>
          Du kannst dich jederzeit im Konto oder per Link in E-Mails zu Paketen austragen. Dann bekommst du keine Pakete und keine E-Mails mehr. Dein Konto kannst du unter „Meine Daten“ löschen.
        </p>
      </section>
      <section>
        <h2>5. Sperrung</h2>
        <p>Wer falsche Angaben macht oder mehrere Konten anlegt, kann gesperrt werden.</p>
      </section>
    </LegalPage>
  );
}
