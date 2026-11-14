import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import * as Flags from "country-flag-icons/react/3x2";
import { RANGES, trafficReport, type Range, type Row } from "@/lib/admin/traffic";
import { PageHeader, Panel, SummaryStrip, TabNav } from "@/components/dashboard/kit";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "Website traffic" };
export const dynamic = "force-dynamic";

const nf = new Intl.NumberFormat("en-US");

function change(now: number, before: number) {
  if (before === 0) return now > 0 ? "New this period" : "No change";
  const pct = Math.round(((now - before) / before) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}% vs previous period`;
}

function dayLabel(day: string) {
  const [, m, d] = day.split("-").map(Number);
  return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${d}`;
}

/** The country flag for an ISO code, or the code itself when there is no flag (e.g. "XX", Tor). */
function CountryMark({ code }: { code: string }) {
  const Flag = (Flags as Record<string, Flags.FlagComponent | undefined>)[code.toUpperCase()];
  if (!Flag) {
    return <span className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">{code}</span>;
  }
  return <Flag title={code} className="h-4 w-6 shrink-0 rounded-[3px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)]" />;
}

/** Ranked list with a share bar behind each row. */
function Ranked({ rows, total, empty, mono }: { rows: (Row & { code?: string | null })[]; total: number; empty: string; mono?: boolean }) {
  if (rows.length === 0) return <p className="px-5 py-6 text-sm text-muted-foreground">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.count), 1);
  return (
    <ul className="divide-y divide-border">
      {rows.map((r) => (
        <li key={`${r.label}-${r.code ?? ""}`} className="relative px-5 py-2.5">
          <span className="absolute inset-y-1 left-2 rounded bg-plum-600/[0.08]" style={{ width: `calc(${(r.count / max) * 100}% - 16px)` }} aria-hidden />
          <span className="relative flex items-center justify-between gap-4 text-sm">
            <span className={`flex min-w-0 items-center gap-2 truncate text-foreground ${mono ? "font-mono text-[13px]" : ""}`}>
              {r.code && <CountryMark code={r.code} />}
              <span className="truncate">{r.label}</span>
            </span>
            <span className="shrink-0 tabular-nums text-muted-foreground">
              {nf.format(r.count)}
              <span className="ml-2 inline-block w-10 text-right text-[12px]">{total ? Math.round((r.count / total) * 100) : 0}%</span>
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function TrafficPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range } = await searchParams;
  const days = (RANGES.find((r) => String(r) === range) ?? 30) as Range;
  const t = await trafficReport(days);
  const peak = Math.max(...t.series.map((d) => d.views), 1);
  const every = days <= 7 ? 1 : days <= 30 ? 5 : 15;

  return (
    <>
      <PageHeader
        title="Website traffic"
        description="Visits to baciid.com, recorded on our own server. No IP addresses are stored; countries come from Cloudflare."
      />
      <TabNav
        tabs={RANGES.map((r) => ({ label: `Last ${r} days`, href: `/admin/traffic?range=${r}`, active: r === days }))}
      />

      {t.views === 0 && t.prevViews === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No visits recorded yet"
          description="Visits to the public website appear here within seconds. The portal, admin and bots are not counted."
        />
      ) : (
        <div className="space-y-6">
          <SummaryStrip
            items={[
              { label: "Page views", value: nf.format(t.views), sub: change(t.views, t.prevViews) },
              { label: "Visitors", value: nf.format(t.visitors), sub: change(t.visitors, t.prevVisitors) },
              { label: "Pages per visitor", value: t.visitors ? (t.views / t.visitors).toFixed(1) : "—", sub: "Views ÷ daily visitors" },
              { label: "On the site now", value: t.liveVisitors, sub: "Last 30 minutes" },
            ]}
          />

          <Panel title="Visits per day" description="Bars = page views · dark part = visitors (Somalia time)">
            <div className="flex h-48 items-end gap-[2px]" role="img" aria-label={`Page views per day for the last ${days} days`}>
              {t.series.map((d) => (
                <div key={d.day} className="group relative flex h-full flex-1 items-end" title={`${dayLabel(d.day)}: ${d.views} views, ${d.visitors} visitors`}>
                  <div className="relative w-full rounded-t bg-plum-600/25" style={{ height: `${(d.views / peak) * 100}%` }}>
                    <div className="absolute inset-x-0 bottom-0 rounded-t bg-plum-600" style={{ height: d.views ? `${(d.visitors / d.views) * 100}%` : 0 }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-[2px] text-[11px] text-muted-foreground">
              {t.series.map((d, i) => (
                <span key={d.day} className="flex-1 whitespace-nowrap text-center">
                  {(days - 1 - i) % every === 0 ? dayLabel(d.day) : ""}
                </span>
              ))}
            </div>
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Top pages" flush>
              <Ranked rows={t.pages} total={t.views} empty="No page views in this period." mono />
            </Panel>
            <Panel title="Countries" description="Where visitors are browsing from" flush>
              <Ranked rows={t.countries} total={t.views} empty="No visits in this period." />
            </Panel>
            <Panel title="Where visitors came from" description="The site that linked to baciid.com" flush>
              <Ranked rows={t.referrers} total={t.views} empty="No visits in this period." />
            </Panel>
            <div className="space-y-6">
              <Panel title="Devices" flush>
                <Ranked rows={t.devices} total={t.views} empty="No visits in this period." />
              </Panel>
              <Panel title="Browsers" flush>
                <Ranked rows={t.browsers} total={t.views} empty="No visits in this period." />
              </Panel>
            </div>
            {t.sources.length > 0 && (
              <Panel title="Campaigns" description="Links tagged with ?utm_source= or ?ref=" flush>
                <Ranked rows={t.sources} total={t.views} empty="" mono />
              </Panel>
            )}
          </div>
        </div>
      )}
    </>
  );
}
