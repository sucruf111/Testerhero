# TesterHero

Plattform für eine Agentur, die Überraschungspakete mit neuen Produkten verschickt (Mystery-Pakete, für Tester komplett kostenlos):

1. Tester tragen sich kostenlos ein, bestätigen ihre E-Mail-Adresse und geben ihre Lieferadresse an.
2. Die Agentur legt ein Produkt an und stellt es auf „Aktiv“. Das System verteilt die Pakete sofort per Zufall an berechtigte Tester.
3. Die Agentur verschickt die Pakete. Tester erfahren nie vorab, was drin ist, auch nicht im Konto. Das Produkt dürfen sie behalten.

Tester können genau zwei Dinge tun: sich eintragen und wieder austragen. Es gibt keine Bewertungen und keine Paketliste.

Die gesamte Oberfläche ist auf Deutsch.

## Regeln beim Verteilen

- Pakete bekommen nur eingetragene Tester mit bestätigter E-Mail-Adresse.
- Tester sehen nirgends feste Termine oder Uhrzeiten. Pakete gehen per Zufall an eingetragene Tester. Es gibt keinen Anspruch auf ein Paket, ein bestimmtes Produkt oder einen bestimmten Zeitpunkt.
- Niemand bekommt dasselbe Produkt zweimal, auch nicht nach einer Stornierung.
- Pro Haushalt (gleiche Adresse, Schreibweise wie „Str.“ und „Straße“ wird erkannt) geht jedes Produkt nur an eine Person.
- Mitmachen nur ab 18 (Bestätigung bei der Anmeldung). Erotikprodukte (Häkchen im Admin) gehen nur an Tester, die das bei der Anmeldung oder im Konto ausdrücklich erlaubt haben.
- Höchstens X Pakete in Y Tagen pro Person. Die Werte stellt die Agentur unter **Einstellungen** ein (Standard: 3 in 30 Tagen).
- Freie Plätze werden automatisch nachverteilt: bei neuen Anmeldungen, Abmeldungen und Stornierungen, außerdem einmal täglich per Vercel Cron. Die Agentur kann jederzeit auch „Jetzt verteilen“ klicken.
- Die Verteilung läuft unter einer Datenbank-Sperre. Auch bei gleichzeitigen Aufrufen wird nie mehr vergeben, als Plätze da sind.

## Funktionen

**Für Tester**
- Startseite mit 3D-Animation, Ablauf in drei Schritten, „Das Wichtigste“ und Fragen
- Anmeldung mit Lieferadresse, Bestätigung „mindestens 18“ und Bestätigung per E-Mail
- Konto: zeigt, ob man eingetragen ist, und die Lieferadresse. Knopf „Austragen“ oder „Wieder eintragen“
- Meine Daten: Adresse und Passwort ändern, Erotikprodukte erlauben, Konto löschen
- Austragen per Link in E-Mails zu Paketen (ohne Login) oder One-Click im E-Mail-Programm (RFC 8058)

**Für die Agentur (`/admin`)**
- Übersicht: zu versenden, versendet, Tester, aktive Produkte, freie Plätze
- Produkte anlegen (Name, Bild-URL oder Upload über Vercel Blob), aktivieren, beenden, als Erotikprodukt markieren
- Pro Produkt: wer es bekommen hat, als versendet markieren, stornieren (einzeln oder mehrere)
- Versand-Seite mit allen Adressen, „Adressen kopieren“ (für Excel/Google Sheets), „Versendet“ und CSV-Versandliste
- Tester als Tabelle mit Name und Adresse in eigenen Spalten, „Name + Adresse kopieren“ (Tab-getrennt und als HTML-Tabelle, PLZ bleibt Text), CSV-Export, sperren, löschen, interne Notizen
- Einstellungen für die Limits

**Automatische E-Mails** (über Resend): Bestätigungslink, verteilt (ohne Produktnamen), verschickt, storniert, Passwort zurücksetzen.

## Technik

| Bereich | Lösung |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| Design | Tailwind CSS 4, Schriften Bricolage Grotesque + Plus Jakarta Sans (selbst gehostet), Lucide-Icons |
| Datenbank | Postgres (empfohlen: Neon über den Vercel Marketplace) mit Drizzle ORM |
| Login | Eigene, signierte Session-Cookies (JWT/HS256), Passwörter mit scrypt |
| E-Mail | Resend (ohne API-Key werden E-Mails nur ins Server-Log geschrieben) |
| Zeitplan | Vercel Cron, täglich `/api/cron/verteilen` (siehe `vercel.json`) |
| Hosting | Vercel |

## Lokal starten

Voraussetzungen: Node.js ≥ 20.9 und Docker (für die lokale Datenbank). Wer schon ein eigenes Postgres hat, lässt den Docker-Schritt weg und trägt die Verbindung in `.env.local` ein.

```bash
npm install
docker compose up -d   # lokale Postgres-Datenbank auf Port 5432
npm run setup          # legt .env.local an, erstellt die Tabellen und Demo-Daten
npm run dev
```

- Website: http://localhost:3000
- Agentur: http://localhost:3000/admin (Zugang steht nach `npm run setup` im Terminal und in `.env.local`)
- Demo-Tester nach dem Setup: `lena.mueller@example.com` / `tester123`

Ohne `RESEND_API_KEY` erscheinen alle E-Mails mit ihren Links im Terminal.

Wichtig: Die Vorschau-Deployments bei Vercel nutzen dieselbe Datenbank wie die Live-Seite. Deshalb lokal nie mit der Vercel-Datenbank arbeiten (`vercel env pull` nicht nach `.env.local`), sonst landen Demo-Daten auf der echten Seite.

Prüfen vor jedem Push: `npx tsc --noEmit` und `npm run build`.

## Auf Vercel

1. Repository in Vercel importieren (Next.js wird erkannt), Produktions-Branch `main`.
2. **Storage → Neon Postgres** hinzufügen. Damit wird `DATABASE_URL` gesetzt.
3. Unter **Settings → Environment Variables**:
   - `AUTH_SECRET`: zufälliger Wert, z. B. `openssl rand -base64 32`
   - `CRON_SECRET`: zufälliger Wert, schützt den täglichen Verteil-Job
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`: Zugang für die Agentur
   - `RESEND_API_KEY`, `EMAIL_FROM`: nachdem die Absender-Domain bei Resend bestätigt ist
   - `APP_URL`: `https://www.testerhero.app` (Adresse für Links in E-Mails)
   - optional **Storage → Blob** für Bild-Uploads
4. Neu deployen. Die Datenbank-Tabellen werden beim Build automatisch angelegt (`vercel-build`).
5. Eigene Domain unter **Settings → Domains** verbinden.

## Datenmodell

- `testers`: Profil, Lieferadresse, Adress-Schlüssel (für die Haushalts-Regel), Status (`active`, `unsubscribed`, `blocked`), Altersbestätigung und Erotik-Zustimmung
- `products`: Produkt mit Anzahl Paketen, „Verteilen bis“, Status (`draft`, `active`, `closed`)
- `applications`: ein Paket pro Tester und Produkt: `accepted` (verteilt) → `shipped` (versendet), dazu `rejected` (storniert) und `withdrawn` (Tester abgemeldet oder gesperrt)
- `settings`: Limits beim Verteilen
- Altlasten ohne Funktion: Tabelle `reviews`, die Status `pending`, `received`, `reviewed` und die Spalte `settings.max_open_tests`. Sie bleiben in der Datenbank, damit keine Daten verloren gehen.

Schema ändern: `lib/db/schema.ts` anpassen, `npm run db:generate` ausführen und die neue Migration committen.

## Vor dem Start

- Impressum, Datenschutz und Teilnahmebedingungen (`app/(site)/…`) mit den Daten der Agentur ergänzen und rechtlich prüfen lassen.
- Absender-Domain bei Resend bestätigen (SPF/DKIM), damit E-Mails nicht im Spam landen.
- Sichere Werte für `ADMIN_PASSWORD`, `AUTH_SECRET` und `CRON_SECRET` setzen.
