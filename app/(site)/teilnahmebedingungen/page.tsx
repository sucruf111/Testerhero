import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { getSettings } from "@/lib/claims";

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
          Wenn es ein neues Produkt gibt, losen wir per Zufall aus, wer es bekommt. Mitlosen kann, wer angemeldet ist und seine E-Mail-Adresse
          bestätigt hat. Einen Anspruch auf ein Paket gibt es nicht.
        </p>
        <ul>
          <li>
            Pro Person gibt es höchstens {settings.maxClaimsPerWindow} Pakete in {settings.claimWindowDays} Tagen.
          </li>
          <li>Niemand bekommt dasselbe Produkt zweimal. Das gilt auch für Personen mit derselben Adresse.</li>
          <li>
            Erotikprodukte bekommt nur, wer bestätigt hat, mindestens 18 Jahre alt zu sein, und sie in seinem Konto ausdrücklich erlaubt
            hat. Diese Erlaubnis kann man jederzeit zurücknehmen.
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
        <h2>4. Abmelden</h2>
        <p>
          Du kannst dich jederzeit über den Link in unseren E-Mails oder in deinem Konto abmelden. Dann bekommst du keine Pakete und keine
          E-Mails mehr. Dein Konto kannst du dort auch ganz löschen.
        </p>
      </section>
      <section>
        <h2>5. Sperrung</h2>
        <p>Wer falsche Angaben macht oder mehrere Konten anlegt, kann gesperrt werden.</p>
      </section>
    </LegalPage>
  );
}
