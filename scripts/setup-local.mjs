/**
 * Richtet die lokale Entwicklung ein:  npm run setup
 * Legt .env.local mit zufälligen Schlüsseln an, falls es die Datei noch nicht gibt.
 * Danach laufen Migration und Demo-Daten (siehe package.json).
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const target = process.env.SETUP_ENV_FILE ?? ".env.local";

if (existsSync(target)) {
  console.log(`ℹ️  ${target} gibt es schon. Die Datei bleibt unverändert.`);
} else {
  const secret = () => randomBytes(32).toString("base64url");
  const password = randomBytes(9).toString("base64url");
  const values = {
    AUTH_SECRET: secret(),
    CRON_SECRET: secret(),
    ADMIN_EMAIL: "admin@testerhero.app",
    ADMIN_PASSWORD: password,
  };
  const env = readFileSync(".env.example", "utf8")
    .split("\n")
    .map((line) => {
      const key = line.split("=")[0];
      return key in values ? `${key}=${values[key]}` : line;
    })
    .join("\n");
  writeFileSync(target, env);
  console.log(`✅ ${target} angelegt.`);
  console.log(`   Agentur-Login unter /admin:  ${values.ADMIN_EMAIL}  /  ${password}`);
}
