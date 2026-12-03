# Übergabe: offene Aufgaben für die lokale Session

Stand: 3. Dezember 2026. Der Code auf `main` ist live unter https://www.testerhero.app.
Zwei Aufgaben sind bewusst offen geblieben, weil sie Zugänge brauchen, die es nur lokal gibt.

**Stand 03.12.2026, Branch `texte-neon`:** Die Texte für Tester und Agentur sind überarbeitet. Der frühere Status-Kasten und die Uhrzeit-Anzeige sind entfernt. Resend ist eingerichtet: Die Domain ist bestätigt, Schlüssel und Absender stehen bei Vercel und gelten ab dem nächsten Deployment auf main.

Erst lesen: `CLAUDE.md` (Regeln und Stolperfallen) und `README.md` (lokal starten).

---

## Aufgabe 1: Alle Texte und E-Mails mit Gemini 4 Neon überarbeiten

Der Auftraggeber will, dass **Gemini 4 Neon über die Antigravity CLI (`agy`)** alle Texte und E-Mails überarbeitet: sehr einfach, sehr gut verständlich. Die Texte sollen also wirklich von Gemini kommen. Die lokale Session steuert nur und baut die Ergebnisse ein.

### Antigravity CLI

In der Cloud war `agy` nicht installiert. Die folgenden Angaben stammen aus Blogs und einem GitHub-Issue (nicht von Google) und sind **nicht geprüft**. Bitte zuerst mit `agy --help` und `agy models` gegenprüfen.

- Installation: `curl -fsSL https://antigravity.google/cli/install.sh | bash` (legt `~/.local/bin/agy` an)
- Modelle: `gemini-4-neon-low`, `-medium`, `-high`, eventuell `-xhigh`. Neon gibt es laut Quellen nur mit Google AI Pro, Ultra oder Enterprise, oder mit `GEMINI_API_KEY`.
- Ohne Rückfragen: `agy -p "<Auftrag>" --model gemini-4-neon-high --output-format json --print-timeout 300s`
  - Die Antwort steht im Feld `response`. Vor dem Übernehmen `status` und `denied_actions` prüfen.
  - `--mode plan` verhindert, dass `agy` selbst Dateien ändert. `120s` Zeitlimit war laut Quelle für `-high` zu kurz.
  - Mit `--json-schema` lässt sich eine feste Antwortform erzwingen.

Wenn `agy` lokal nicht läuft oder Neon nicht freigeschaltet ist: den Auftraggeber fragen, nicht stillschweigend ein anderes Modell nehmen.

### Vorgehen

1. Pro Datei die sichtbaren deutschen Texte heraussuchen (Liste unten).
2. Texte samt Regeln an `agy` geben und eine Zuordnung „alter Text → neuer Text“ als JSON verlangen. Gemini soll **keinen Code** zurückgeben.
3. Die neuen Texte selbst in die Dateien einsetzen. Platzhalter wie `${settings.maxClaimsPerWindow}`, `{freeSlots}` oder `${tester.firstName}` bleiben unverändert stehen.
4. `npx tsc --noEmit` und `npm run build`. Dann Startseite, Anmeldung, Konto und Admin am Handy und am Computer ansehen.
5. E-Mails prüfen: Ohne `RESEND_API_KEY` stehen Betreff und Links im Terminal. Für den ganzen Text `renderText`/`renderHtml` in `lib/email/index.ts` ansehen.

### Regeln, die Gemini bekommen muss

- Sehr einfaches Deutsch, kurze Sätze, Du-Form. Keine Werbesprache, keine Floskeln, nichts, was nach KI klingt.
- Inhalt nicht ändern, nur die Sprache. Nichts erfinden und nichts versprechen, was nicht dasteht.
- Feste Aussagen: „100 % kostenlos“, kein Abo, keine Zahlungsdaten, Versand kostenlos, jederzeit austragen, ab 18.
- Ablauf in drei Schritten: „Kostenlos eintragen“, „Adresse hinterlegen“, „Vielleicht kommt ein Paket“. Es gibt keine Bewertung und nichts, was Tester tun müssen.
- Tester erfahren nie, was im Paket ist. Kein Produktname in Tester-Texten und E-Mails.
- Pakete werden per Zufall verteilt, nicht als Lotterie. Texte für Tester nennen keine festen Termine, Uhrzeiten oder Zyklen. Es gibt keinen Anspruch auf ein Paket, ein bestimmtes Produkt oder einen bestimmten Zeitpunkt.
- Texte in der 3D-Animation und auf Knöpfen bleiben kurz: Überschrift höchstens etwa 30 Zeichen, Schritt-Text höchstens zwei Sätze. Die große Überschrift muss auf 360 px Breite passen.
- Rechtstexte (Impressum, Datenschutz, Teilnahmebedingungen): nur sprachlich vereinfachen, Inhalt und Platzhalter in eckigen Klammern unverändert lassen.

### Dateien mit Texten

Für Tester sichtbar (zuerst):

- `components/story/story.tsx` – Überschrift, Einleitung, drei Schritte, Vertrauenspunkte
- `app/(site)/page.tsx` – Regeln, Fragen und Antworten
- `components/fomo/sticky-cta.tsx`
- `lib/email/templates.ts` und der Rahmen in `lib/email/index.ts` (Grußformel, Fußzeile)
- `app/(site)/registrieren/*`, `app/(site)/anmelden/*`, `app/(site)/passwort-vergessen/*`, `app/(site)/passwort-zuruecksetzen/*`
- `app/(site)/email-bestaetigen/page.tsx`, `app/(site)/abmelden/*`
- `app/(site)/konto/*` (Übersicht, Meine Daten, Bestätigungs-Hinweis)
- `components/site/header.tsx`, `mobile-nav.tsx`, `footer.tsx`, `auth-shell.tsx`, `address-fields.tsx`
- `lib/validation.ts` und `lib/actions/auth.ts`, `lib/actions/tester.ts` – Fehlermeldungen und Bestätigungen
- `app/layout.tsx`, `app/not-found.tsx` – Seitentitel und Beschreibung
- `components/story/products.ts` – Namen der Beispielprodukte (ohne Marken)
- `app/(site)/teilnahmebedingungen/page.tsx`, `datenschutz/page.tsx`, `impressum/page.tsx` – nur Sprache

Nur für die Agentur sichtbar (danach): `app/admin/**`, `components/admin/*`, `lib/actions/admin.ts`, `lib/constants.ts`.

### Vorher mit dem Auftraggeber klären

- **„Woher kommen die Produkte?“** (Frage auf der Startseite). Die jetzige Antwort ist bewusst allgemein: „Von Herstellern und Händlern, mit denen wir zusammenarbeiten.“ Der wahre Grund, warum die Pakete kostenlos sind, steht nirgends. Bitte erfragen, sonst bleibt die Antwort so.
- Impressum und Datenschutz enthalten Platzhalter in eckigen Klammern. Die echten Angaben muss der Auftraggeber liefern.

---

## Aufgabe 2: E-Mail-Versand mit Resend einrichten

Ohne Resend verschickt die Live-Seite **keine E-Mails**. Neue Tester bekommen dann keinen Bestätigungslink und können keine Pakete bekommen. Das ist die dringendere Aufgabe.

### Was schon da ist

- Der Code ist fertig (`lib/email/index.ts`): Mit `RESEND_API_KEY` wird über die Resend-API verschickt, ohne den Schlüssel nur ins Server-Log geschrieben.
- Die Domain `testerhero.app` ist bei Vercel gekauft, die DNS-Einträge liegen bei Vercel. `testerhero.app` leitet auf `www.testerhero.app` weiter.
- Vercel-Projekt `testerhero` im Team mit dem Kürzel `private-2aca`.
- `APP_URL` ist für Production auf `https://www.testerhero.app` gesetzt. Damit zeigen alle Links in E-Mails auf die eigene Domain.
- Bei Vercel fehlen noch: `RESEND_API_KEY`, `EMAIL_FROM`, optional `EMAIL_REPLY_TO`.

### Schritte

1. Bei https://resend.com ein Konto anlegen (kostenlos reicht für den Start).
2. In Resend unter **Domains** `testerhero.app` hinzufügen, Region **EU (Irland)**.
3. Resend zeigt DNS-Einträge an (MX und TXT für `send`, TXT für `resend._domainkey`). Diese bei Vercel eintragen:
   - im Vercel-Dashboard unter Domains → `testerhero.app` → DNS Records, oder
   - mit der Vercel-CLI, z. B. `vercel dns add testerhero.app send MX <Wert von Resend> 10`
   Die Werte genau so übernehmen, wie Resend sie anzeigt.
4. Zusätzlich empfohlen: TXT-Eintrag `_dmarc` mit `v=DMARC1; p=none;`.
5. In Resend auf **Verify** klicken und warten, bis die Domain bestätigt ist.
6. In Resend einen API-Key anlegen: Berechtigung **Sending access**, beschränkt auf `testerhero.app`.
7. Bei Vercel für **Production** setzen (Key als „Sensitive“, nie in den Chat oder in Dateien):
   - `RESEND_API_KEY`
   - `EMAIL_FROM` = `TesterHero <hallo@testerhero.app>`
   - optional `EMAIL_REPLY_TO` = eine Adresse, die jemand liest. Sonst laufen Antworten ins Leere.
8. Neu deployen (ein Push auf `main` oder „Redeploy“ bei Vercel), damit die Werte wirken.
9. Testen: auf der Live-Seite mit einer eigenen Adresse anmelden. Die Bestätigungs-E-Mail muss ankommen, der Link muss funktionieren, und der Abmelde-Link in der E-Mail auch. Spam-Ordner prüfen.

Vorschau-Deployments sollten **keinen** `RESEND_API_KEY` bekommen. Sie nutzen die Live-Datenbank und würden sonst echte E-Mails an echte Tester schicken.

---

## Weitere offene Punkte

- Die PLZ bleibt beim Kopieren der Tester-Tabelle als Text markiert (für führende Nullen wie „01067“). Das ist im Browser getestet, aber nicht in Excel und Google Sheets selbst. Bitte einmal mit einer echten Tabelle prüfen.
- GitHub: Standard-Branch ist noch nicht `main`.
- In der Neon-Datenbank liegt eine fremde Tabelle `public.products`, die nicht zu diesem Projekt gehört. Nicht anfassen.
