# TesterHero – Hinweise für die Arbeit am Projekt

Deutschsprachige Website für eine Agentur, die kostenlose Überraschungspakete verschickt. Tester tragen sich ein, hinterlegen ihre Adresse und können sich jederzeit wieder austragen. Mit etwas Glück bekommen sie irgendwann ein Paket. Mehr können sie nicht tun: keine Bewertungen, keine Paketliste, und sie erfahren nie vorab, was im Paket ist. Überblick und Funktionen stehen in `README.md`, offene Aufgaben in `docs/UEBERGABE.md`.

## Befehle

```bash
npm install
docker compose up -d   # lokale Postgres-Datenbank
npm run setup          # .env.local, Tabellen, Demo-Daten
npm run dev            # http://localhost:3000, Agentur unter /admin
npx tsc --noEmit       # Typprüfung
npm run build          # muss vor jedem Push durchlaufen
npm run db:generate    # nach Änderungen an lib/db/schema.ts, Migration committen
```

Es gibt keine automatischen Tests im Repo. Nach Änderungen: Typprüfung, Build und die betroffenen Seiten im Browser durchklicken.

## Aufbau

- Next.js 16 App Router (`proxy.ts` statt Middleware, `params`/`searchParams` sind Promises), React 19, Tailwind CSS 4 (Farben und Schriften als `@theme` in `app/globals.css`).
- `app/(site)`: öffentliche Seiten und Tester-Konto. `app/admin`: Agentur-Bereich.
- `lib/claims.ts`: Verteilung per Zufall (`distribute()`), läuft unter einer Datenbank-Sperre. Sie läuft im Hintergrund (neues Produkt, neue Tester, täglicher Cron). Tester sehen davon nichts. `lib/actions/*`: Server Actions. `lib/email/*`: E-Mail-Texte und Versand über Resend.
- `components/story/*`: 3D-Animation der Startseite (Three.js). `engine.ts` hat eine Zeitachse von 0 bis 1, `story.tsx` bildet die Scroll-Position darauf ab (`TIMELINE_END`). Produkte und ihre 3D-Modelle stehen in `products.ts` und `public/models`.
- Datenbank: Postgres mit Drizzle. Alle Tabellen liegen im Schema `testerhero`, nicht in `public`.

## Stolperfallen

- **Vorschau = Live-Datenbank.** Vorschau-Deployments bei Vercel nutzen dieselbe Datenbank wie die Live-Seite. Lokal nur gegen die lokale Datenbank arbeiten. `npm run db:seed` nie gegen die Vercel-Datenbank laufen lassen.
- **Push auf `main` ist sofort live** (testerhero.app). Migrationen laufen beim Build automatisch.
- Drizzle lässt bei Abfragen auf eine einzelne Tabelle den Tabellennamen in `sql`-Vorlagen weg. Unterabfragen deshalb mit vollen Namen schreiben, z. B. `testerhero.applications x where x.product_id = "products"."id"`.
- Altlasten ohne Funktion bleiben in der Datenbank: Tabelle `reviews`, Status `pending`/`received`/`reviewed`, Spalte `settings.max_open_tests`. Nicht löschen, ohne den Auftraggeber zu fragen.
- Geheime Werte (Vercel, Resend, Google) nie in Dateien, Commits oder den Chat schreiben.

## Regeln für alle Texte

- Sehr einfaches Deutsch, kurze Sätze, Du-Form. Keine Werbefloskeln, nichts, was nach KI klingt.
- Nur wahre Aussagen. Zahlen auf der Startseite kommen aus der Datenbank (`lib/public-stats.ts`) und werden nie geschätzt.
- Es heißt „100 % kostenlos“. Die drei Schritte heißen: „Kostenlos eintragen“, „Adresse hinterlegen“, „Vielleicht kommt ein Paket“.
- Keine Auslosung für Tester (Vorgabe des Auftraggebers vom 03.12.2026): keine Wörter wie „verlosen“, „ausgelost“, „Runde“ oder „Gewinn“, keine Termine, Uhrzeiten oder Countdowns. Nichts verspricht ein Paket oder einen Zeitpunkt, auch nicht „in den nächsten Tagen“ oder „dein Paket“, solange es keins gibt. Erlaubt: „mit etwas Glück“, „per Zufall“, „vielleicht“.
- Feste Wörter: „eintragen“ und „austragen“ für Mitmachen und Aufhören, „einloggen“ und „ausloggen“ nur für das Konto. „Anmelden“ und „abmelden“ kommen in Texten nicht vor (die Adressen `/anmelden` und `/abmelden` bleiben). Im Agentur-Bereich heißt der Vorgang „verteilen“.
- Tester sehen nie, welches Produkt sie bekommen. Kein Text, keine E-Mail und keine Seite im Konto darf einen Produktnamen nennen.
- Die Beispielprodukte der Startseite heißen „Beispielprodukte“ und werden ohne Markennamen beschriftet.
- Überschriften müssen auf 360 px Breite passen. Lange deutsche Wörter in großer Schrift vorher am Handy prüfen.
