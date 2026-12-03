import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Download, Search, UsersRound } from "lucide-react";
import { CopyRows } from "@/components/admin/copy-rows";
import { PageHeader, Tabs, td, th } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/button";
import { Alert, Input } from "@/components/ui/form";
import { Badge, EmptyState } from "@/components/ui/misc";
import { getTesters, type TesterFilter } from "@/lib/admin-queries";
import { requireAdmin } from "@/lib/auth/session";
import { COUNTRIES, TESTER_STATUS } from "@/lib/constants";

export const metadata: Metadata = { title: "Tester" };

const STATUS_VALUES = ["ready", "unverified", "unsubscribed", "blocked"] as const;

/** Spalten, die „Name + Adresse kopieren“ in die Zwischenablage legt */
const COPY_HEADERS = ["Vorname", "Nachname", "Straße und Hausnummer", "Adresszusatz", "PLZ", "Ort", "Land"];
const PLZ_COLUMN = 4;

export default async function AdminTestersPage({ searchParams }: PageProps<"/admin/tester">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const status = STATUS_VALUES.find((s) => s === sp.status);
  const filter: TesterFilter = { q: q || undefined, status };
  const testers = await getTesters(filter);

  const qs = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { q: q || undefined, status, ...overrides };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    const s = params.toString();
    return `/admin/tester${s ? `?${s}` : ""}`;
  };
  const exportParams = new URLSearchParams();
  if (q) exportParams.set("q", q);
  if (status) exportParams.set("status", status);

  const country = (code: string) => COUNTRIES[code] ?? code;
  const copyRows = testers.map((t) => [t.firstName, t.lastName, t.street, t.addressExtra, t.postalCode, t.city, country(t.country)]);

  return (
    <div>
      <PageHeader
        title="Tester"
        description={`${testers.length} ${testers.length === 1 ? "Person" : "Personen"} in dieser Liste`}
        actions={
          <>
            <CopyRows headers={COPY_HEADERS} rows={copyRows} textColumns={[PLZ_COLUMN]} label="Name + Adresse kopieren" variant="primary" />
            <a href={`/admin/export/tester?${exportParams}`} className={buttonClass("secondary", "sm")}>
              <Download /> CSV-Datei
            </a>
          </>
        }
      />
      {sp.geloescht && <Alert tone="success" className="mb-4">Der Tester ist gelöscht.</Alert>}

      <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <Tabs
          items={[
            { href: qs({ status: undefined }), label: "Alle", active: !status },
            { href: qs({ status: "ready" }), label: "Bekommen Pakete", active: status === "ready" },
            { href: qs({ status: "unverified" }), label: "Unbestätigt", active: status === "unverified" },
            { href: qs({ status: "unsubscribed" }), label: "Abgemeldet", active: status === "unsubscribed" },
            { href: qs({ status: "blocked" }), label: "Gesperrt", active: status === "blocked" },
          ]}
        />
        <form className="flex flex-col gap-2 sm:flex-row" action="/admin/tester">
          {status && <input type="hidden" name="status" value={status} />}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <Input name="q" defaultValue={q} placeholder="Name, E-Mail, Ort, PLZ" className="h-9 py-0 pl-9 text-sm sm:w-64" aria-label="Tester suchen" />
          </div>
          <button type="submit" className={buttonClass("dark", "sm", "h-9")}>
            Suchen
          </button>
        </form>
      </div>

      <p className="mt-3 text-[13px] text-muted">
        Für Excel oder Google Sheets: auf „Name + Adresse kopieren“ klicken und in der Tabelle einfügen (Strg+V). Jede Angabe landet in einer
        eigenen Spalte. Kopiert wird immer die Liste, die du gerade siehst.
      </p>

      <div className="mt-3">
        {testers.length === 0 ? (
          <EmptyState icon={<UsersRound />} title="Keine Tester gefunden">
            {q || status ? "Versuch es mit einer anderen Suche." : "Sobald sich jemand anmeldet, steht er hier."}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full min-w-[68rem]">
              <thead className="border-b border-line bg-cream/60">
                <tr>
                  <th className={th}>Vorname</th>
                  <th className={th}>Nachname</th>
                  <th className={th}>Straße und Hausnummer</th>
                  <th className={th}>Adresszusatz</th>
                  <th className={th}>PLZ</th>
                  <th className={th}>Ort</th>
                  <th className={th}>Land</th>
                  <th className={th}>E-Mail</th>
                  <th className={th}>Pakete</th>
                  <th className={th}>Status</th>
                  <th className={th}>
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {testers.map((t) => {
                  const st = TESTER_STATUS[t.status];
                  const unverified = !t.emailVerifiedAt && t.status === "active";
                  return (
                    <tr key={t.id} className="transition hover:bg-cream/60">
                      <td className={`${td} font-semibold whitespace-nowrap`}>{t.firstName}</td>
                      <td className={`${td} font-semibold whitespace-nowrap`}>{t.lastName}</td>
                      <td className={`${td} whitespace-nowrap`}>{t.street}</td>
                      <td className={`${td} whitespace-nowrap text-ink-soft`}>{t.addressExtra}</td>
                      <td className={`${td} tabular-nums`}>{t.postalCode}</td>
                      <td className={`${td} whitespace-nowrap`}>{t.city}</td>
                      <td className={`${td} whitespace-nowrap`}>{country(t.country)}</td>
                      <td className={`${td} text-ink-soft`}>{t.email}</td>
                      <td className={`${td} tabular-nums`}>{t.packages}</td>
                      <td className={td}>
                        <Badge tone={unverified ? "amber" : st.tone}>{unverified ? "Unbestätigt" : st.label}</Badge>
                      </td>
                      <td className={td}>
                        <Link
                          href={`/admin/tester/${t.id}`}
                          className="grid size-7 place-items-center rounded-lg text-muted hover:bg-sand hover:text-ink"
                          aria-label={`${t.firstName} ${t.lastName} öffnen`}
                          title="Öffnen"
                        >
                          <ChevronRight className="size-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
