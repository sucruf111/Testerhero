import type { ApplicationStatus, ProductStatus, TesterStatus } from "@/lib/db/schema";

export const SITE_NAME = "TesterHero";

export const CATEGORIES = [
  "Haushalt & Küche",
  "Beauty & Pflege",
  "Elektronik & Technik",
  "Sport & Outdoor",
  "Baby & Kind",
  "Haustier",
  "Garten & Heimwerken",
  "Gesundheit & Wellness",
  "Mode & Accessoires",
  "Spielzeug & Freizeit",
  "Büro & Schreibwaren",
  "Auto & Fahrrad",
] as const;

export const COUNTRIES: Record<string, string> = {
  DE: "Deutschland",
  AT: "Österreich",
  CH: "Schweiz",
};

/**
 * Ein Paket ist entweder zugeteilt ("accepted"), versendet ("shipped"), von der Agentur storniert ("rejected")
 * oder frei geworden, weil sich der Tester ausgetragen hat ("withdrawn").
 * "pending", "received" und "reviewed" gibt es nur noch in Altdaten.
 */
export const APPLICATION_STATUS: Record<ApplicationStatus, { label: string; tone: Tone }> = {
  pending: { label: "Wartet", tone: "amber" },
  accepted: { label: "Zu versenden", tone: "violet" },
  shipped: { label: "Versendet", tone: "green" },
  received: { label: "Versendet", tone: "green" },
  reviewed: { label: "Versendet", tone: "green" },
  rejected: { label: "Storniert", tone: "slate" },
  withdrawn: { label: "Ausgetragen", tone: "slate" },
};

/** Status, die einen vergebenen Testplatz bedeuten */
export const SLOT_STATUSES: ApplicationStatus[] = ["accepted", "shipped", "received", "reviewed"];

export const PRODUCT_STATUS: Record<ProductStatus, { label: string; tone: Tone }> = {
  draft: { label: "Entwurf", tone: "slate" },
  active: { label: "Aktiv", tone: "green" },
  closed: { label: "Beendet", tone: "violet" },
};

export const TESTER_STATUS: Record<TesterStatus, { label: string; tone: Tone }> = {
  active: { label: "Aktiv", tone: "green" },
  unsubscribed: { label: "Ausgetragen", tone: "slate" },
  blocked: { label: "Gesperrt", tone: "red" },
};

export type Tone = "amber" | "violet" | "sky" | "coral" | "green" | "slate" | "red";
