import "server-only";
import { getBaseUrl } from "@/lib/config";
import type { EmailContent } from "./index";

type Named = { firstName: string };

export function verifyEmailTemplate(tester: Named, link: string): EmailContent {
  return {
    subject: "Bitte bestätige deine E-Mail-Adresse",
    preheader: "Ein Klick, dann bist du dabei.",
    heading: `Hallo ${tester.firstName},`,
    paragraphs: [
      "danke, dass du dich bei TesterHero eingetragen hast. Bitte klick auf den Link unten, um deine E-Mail-Adresse zu bestätigen.",
      "Danach bist du dabei und kannst Überraschungspakete von uns bekommen.",
    ],
    cta: { label: "E-Mail-Adresse bestätigen", url: link },
    footnote: "Der Link gilt 7 Tage. Wenn du dich nicht eingetragen hast, kannst du diese E-Mail löschen.",
  };
}

export function passwordResetTemplate(tester: Named, link: string): EmailContent {
  return {
    subject: "Dein neues Passwort für TesterHero",
    preheader: "Klick auf den Link, er gilt 1 Stunde.",
    heading: `Hallo ${tester.firstName},`,
    paragraphs: ["du wolltest ein neues Passwort. Über den Link unten kannst du es festlegen."],
    cta: { label: "Neues Passwort festlegen", url: link },
    footnote: "Der Link gilt 1 Stunde. Wenn du kein neues Passwort wolltest, musst du nichts tun.",
  };
}

export function assignedTemplate(tester: Named): EmailContent {
  return {
    subject: "Ein Überraschungspaket für dich",
    preheader: "Prüf kurz deine Adresse. Was drin ist, siehst du beim Auspacken.",
    heading: `Hallo ${tester.firstName},`,
    paragraphs: [
      "gute Nachricht: Du hattest Glück und bekommst ein Überraschungspaket von uns. Was drin ist, verraten wir nicht.",
      "Es kostet dich nichts, und du darfst alles behalten. Bitte prüf kurz, ob deine Adresse stimmt. Wenn es unterwegs ist, schreiben wir dir.",
    ],
    cta: { label: "Adresse prüfen", url: `${getBaseUrl()}/konto/profil` },
  };
}

export function cancelledTemplate(tester: Named): EmailContent {
  return {
    subject: "Wir müssen dein Überraschungspaket leider absagen",
    preheader: "Du bleibst aber eingetragen und kannst weiter Pakete bekommen.",
    heading: `Hallo ${tester.firstName},`,
    paragraphs: [
      "leider können wir dir dieses Paket doch nicht schicken. Du bleibst aber eingetragen. Mit etwas Glück bekommst du ein anderes.",
    ],
  };
}

export function shippedTemplate(tester: Named): EmailContent {
  return {
    subject: "Dein Überraschungspaket ist unterwegs",
    preheader: "Du musst nichts tun. Was drin ist, darfst du behalten.",
    heading: `Hallo ${tester.firstName},`,
    paragraphs: [
      "dein Überraschungspaket ist unterwegs zu dir. Eine Sendungsnummer gibt es nicht.",
      "Du musst nichts weiter tun. Pack es aus und behalte, was drin ist. Viel Freude damit.",
    ],
  };
}
