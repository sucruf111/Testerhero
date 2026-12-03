import "server-only";
import { and, arrayContains, asc, count, desc, eq, getTableColumns, ilike, inArray, isNull, ne, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import type { ApplicationStatus, TesterStatus } from "@/lib/db/schema";

const { applications: a, products: p, testers: t } = schema;

/** Versendet – "received" und "reviewed" gibt es nur noch in Altdaten */
const SHIPPED = ["shipped", "received", "reviewed"] as const;

/* ───────────── Dashboard ───────────── */

export async function getDashboardStats() {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [[testerStats], [appStats], [productStats]] = await Promise.all([
    db
      .select({
        active: sql<number>`count(*) filter (where ${t.status} = 'active')`.mapWith(Number),
        ready: sql<number>`count(*) filter (where ${t.status} = 'active' and ${t.emailVerifiedAt} is not null)`.mapWith(Number),
        unsubscribed: sql<number>`count(*) filter (where ${t.status} = 'unsubscribed')`.mapWith(Number),
        newLast30: sql<number>`count(*) filter (where ${t.createdAt} >= ${since.toISOString()})`.mapWith(Number),
        unverified: sql<number>`count(*) filter (where ${t.emailVerifiedAt} is null and ${t.status} = 'active')`.mapWith(Number),
      })
      .from(t),
    db
      .select({
        accepted: sql<number>`count(*) filter (where ${a.status} = 'accepted')`.mapWith(Number),
        shipped: sql<number>`count(*) filter (where ${a.status} in ('shipped','received','reviewed'))`.mapWith(Number),
        shippedLast30: sql<number>`count(*) filter (where ${a.status} in ('shipped','received','reviewed') and ${a.shippedAt} >= ${since.toISOString()})`.mapWith(
          Number,
        ),
      })
      .from(a),
    db.select({ active: sql<number>`count(*) filter (where ${p.status} = 'active')`.mapWith(Number) }).from(p),
  ]);
  return {
    testers: testerStats,
    applications: appStats,
    products: productStats,
  };
}

export async function getRecentApplications(limit = 8) {
  return db.query.applications.findMany({
    where: ne(a.status, "withdrawn"),
    orderBy: desc(a.decidedAt),
    limit,
    with: {
      tester: { columns: { id: true, firstName: true, lastName: true, city: true } },
      product: { columns: { id: true, title: true } },
    },
  });
}

/* ───────────── Produkte ───────────── */

const productAggregates = {
  takenSlots: sql<number>`count(distinct ${a.id}) filter (where ${a.status} in ('accepted','shipped','received','reviewed'))`.mapWith(Number),
  applicantCount: sql<number>`count(distinct ${a.id}) filter (where ${a.status} <> 'withdrawn')`.mapWith(Number),
  pendingCount: sql<number>`count(distinct ${a.id}) filter (where ${a.status} = 'pending')`.mapWith(Number),
  toShipCount: sql<number>`count(distinct ${a.id}) filter (where ${a.status} = 'accepted')`.mapWith(Number),
  shippedCount: sql<number>`count(distinct ${a.id}) filter (where ${a.status} in ('shipped','received','reviewed'))`.mapWith(Number),
};

export async function getAdminProducts(status?: "draft" | "active" | "closed") {
  return db
    .select({ ...getTableColumns(p), ...productAggregates })
    .from(p)
    .leftJoin(a, eq(a.productId, p.id))
    .where(status ? eq(p.status, status) : undefined)
    .groupBy(p.id)
    .orderBy(sql`case ${p.status} when 'active' then 0 when 'draft' then 1 else 2 end`, desc(p.createdAt));
}

export async function getAdminProduct(id: string) {
  const [row] = await db
    .select({ ...getTableColumns(p), ...productAggregates })
    .from(p)
    .leftJoin(a, eq(a.productId, p.id))
    .where(eq(p.id, id))
    .groupBy(p.id);
  return row ?? null;
}

export async function getProductStatusCounts(productId: string) {
  const rows = await db
    .select({ status: a.status, n: count() })
    .from(a)
    .where(eq(a.productId, productId))
    .groupBy(a.status);
  return Object.fromEntries(rows.map((row) => [row.status, row.n])) as Partial<Record<ApplicationStatus, number>>;
}

export async function getProductApplications(productId: string, status?: ApplicationStatus) {
  return db.query.applications.findMany({
    where: and(eq(a.productId, productId), status ? eq(a.status, status) : undefined),
    with: { tester: true },
    orderBy: [sql`case ${a.status} when 'pending' then 0 when 'accepted' then 1 when 'rejected' then 3 when 'withdrawn' then 4 else 2 end`, asc(a.createdAt)],
  });
}

/* ───────────── Versand ───────────── */

export async function getShippingQueue() {
  return db.query.applications.findMany({
    where: eq(a.status, "accepted"),
    with: { tester: true, product: { columns: { id: true, title: true } } },
    orderBy: [asc(a.productId), asc(a.decidedAt)],
  });
}

export async function getRecentlyShipped(limit = 15) {
  return db.query.applications.findMany({
    where: inArray(a.status, [...SHIPPED]),
    with: {
      tester: { columns: { id: true, firstName: true, lastName: true, city: true } },
      product: { columns: { id: true, title: true } },
    },
    orderBy: desc(a.shippedAt),
    limit,
  });
}

/* ───────────── Tester ───────────── */

export type TesterFilter = { q?: string; status?: TesterStatus | "ready" | "unverified"; interest?: string };

function testerWhere({ q, status, interest }: TesterFilter): SQL | undefined {
  const conditions: (SQL | undefined)[] = [];
  if (q) {
    const pattern = `%${q.replace(/[%_]/g, "\\$&")}%`;
    conditions.push(
      or(
        ilike(t.firstName, pattern),
        ilike(t.lastName, pattern),
        ilike(t.email, pattern),
        ilike(t.city, pattern),
        ilike(t.postalCode, `${q}%`),
        sql`(${t.firstName} || ' ' || ${t.lastName}) ilike ${pattern}`,
      ),
    );
  }
  if (status === "unverified") conditions.push(and(isNull(t.emailVerifiedAt), eq(t.status, "active")));
  // bereit = bekommt Pakete: aktiv und E-Mail bestätigt
  else if (status === "ready") conditions.push(and(sql`${t.emailVerifiedAt} is not null`, eq(t.status, "active")));
  else if (status) conditions.push(eq(t.status, status));
  if (interest) conditions.push(arrayContains(t.interests, [interest]));
  return and(...conditions);
}

/** Alle passenden Tester in einer Liste (ohne Seiten), damit die Tabelle komplett kopiert werden kann */
export async function getTesters(filter: TesterFilter) {
  return db
    .select({
      ...getTableColumns(t),
      packages: sql<number>`count(${a.id}) filter (where ${a.status} in ('accepted','shipped','received','reviewed'))`.mapWith(Number),
    })
    .from(t)
    .leftJoin(a, eq(a.testerId, t.id))
    .where(testerWhere(filter))
    .groupBy(t.id)
    .orderBy(desc(t.createdAt));
}

export async function getTestersForExport(filter: TesterFilter) {
  return db.select().from(t).where(testerWhere(filter)).orderBy(asc(t.lastName), asc(t.firstName));
}

export async function getTesterDetail(id: string) {
  return db.query.testers.findFirst({
    where: eq(t.id, id),
    with: {
      applications: {
        with: { product: { columns: { id: true, title: true, slug: true } } },
        orderBy: desc(a.createdAt),
      },
    },
  });
}
