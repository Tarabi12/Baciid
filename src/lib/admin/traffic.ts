import { db } from "@/lib/db";

/**
 * Website traffic for the admin, from PageView rows (see /api/track).
 * Days are counted in Somalia time (Africa/Mogadishu, UTC+3).
 */

export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];

export type Day = { day: string; views: number; visitors: number };
export type Row = { label: string; count: number };

const DAY_MS = 86_400_000;

function localDay(d: Date) {
  return new Date(d.getTime() + 3 * 3_600_000).toISOString().slice(0, 10);
}

export async function trafficReport(days: Range) {
  const now = Date.now();
  const since = new Date(now - days * DAY_MS);
  const prevSince = new Date(now - 2 * days * DAY_MS);
  const where = { createdAt: { gte: since } };

  const [views, prevViews, daily, prevVisitors, pages, countries, referrers, sources, devices, browsers, live] = await Promise.all([
    db.pageView.count({ where }),
    db.pageView.count({ where: { createdAt: { gte: prevSince, lt: since } } }),
    db.$queryRaw<{ day: Date; views: bigint; visitors: bigint }[]>`
      SELECT date_trunc('day', ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Africa/Mogadishu') AS day,
             count(*) AS views, count(DISTINCT visitor) AS visitors
      FROM "PageView" WHERE "createdAt" >= ${since} GROUP BY 1 ORDER BY 1`,
    db.$queryRaw<{ visitors: bigint }[]>`
      SELECT coalesce(sum(v), 0) AS visitors FROM (
        SELECT count(DISTINCT visitor) AS v FROM "PageView"
        WHERE "createdAt" >= ${prevSince} AND "createdAt" < ${since}
        GROUP BY date_trunc('day', ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Africa/Mogadishu')) d`,
    db.pageView.groupBy({ by: ["path"], where, _count: { _all: true }, orderBy: { _count: { path: "desc" } }, take: 12 }),
    db.pageView.groupBy({ by: ["country"], where, _count: { _all: true }, orderBy: { _count: { country: "desc" } }, take: 15 }),
    db.pageView.groupBy({ by: ["referrer"], where: { ...where, referrer: { not: null } }, _count: { _all: true }, orderBy: { _count: { referrer: "desc" } }, take: 10 }),
    db.pageView.groupBy({ by: ["source"], where: { ...where, source: { not: null } }, _count: { _all: true }, orderBy: { _count: { source: "desc" } }, take: 10 }),
    db.pageView.groupBy({ by: ["device"], where, _count: { _all: true } }),
    db.pageView.groupBy({ by: ["browser"], where, _count: { _all: true } }),
    db.pageView.groupBy({ by: ["visitor"], where: { createdAt: { gte: new Date(now - 30 * 60_000) } } }),
  ]);

  // Every day in the range, including days with no visits.
  const byDay = new Map(daily.map((d) => [d.day.toISOString().slice(0, 10), d]));
  const series: Day[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = localDay(new Date(now - i * DAY_MS));
    const hit = byDay.get(day);
    series.push({ day, views: Number(hit?.views ?? 0), visitors: Number(hit?.visitors ?? 0) });
  }
  const visitors = series.reduce((n, d) => n + d.visitors, 0);

  const names = new Intl.DisplayNames(["en"], { type: "region" });
  const countryName = (cc: string | null) => {
    if (!cc) return "Unknown";
    try {
      return names.of(cc) ?? cc;
    } catch {
      return cc;
    }
  };
  const directViews = views - referrers.reduce((n, r) => n + r._count._all, 0);
  const sorted = (rows: Row[]) => rows.sort((a, b) => b.count - a.count);

  return {
    days,
    views,
    visitors,
    prevViews,
    prevVisitors: Number(prevVisitors[0]?.visitors ?? 0),
    liveVisitors: live.length,
    series,
    pages: pages.map((p) => ({ label: p.path, count: p._count._all })),
    countries: countries.map((c) => ({ label: countryName(c.country), code: c.country, count: c._count._all })),
    referrers: sorted([
      ...(views > 0 ? [{ label: "Direct / unknown", count: Math.max(0, directViews) }] : []),
      ...referrers.map((r) => ({ label: r.referrer ?? "", count: r._count._all })),
    ]),
    sources: sources.map((s) => ({ label: s.source ?? "", count: s._count._all })),
    devices: sorted(devices.map((d) => ({ label: d.device ?? "Unknown", count: d._count._all }))),
    browsers: sorted(browsers.map((b) => ({ label: b.browser ?? "Unknown", count: b._count._all }))),
  };
}

export type TrafficReport = Awaited<ReturnType<typeof trafficReport>>;
