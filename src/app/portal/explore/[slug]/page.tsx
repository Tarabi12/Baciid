import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getService } from "@/lib/content/services";
import { timesheetSolutions } from "@/lib/content/timesheet";
import { site } from "@/lib/site";
import { siteHref } from "@/lib/hosts";
import { Panel, btn } from "@/components/dashboard/kit";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "timesheet-accountant") return { title: "Timesheet Accountant" };
  return { title: getService(slug)?.name ?? "Service" };
}

function Back() {
  return (
    <Link href="/portal/explore" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
      <ChevronLeft className="size-4" /> Baciid services
    </Link>
  );
}

export default async function ExploreServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  if (slug === "timesheet-accountant") {
    return (
      <>
        <Back />
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-foreground">Timesheet Accountant</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Baciid&apos;s business software for day-to-day accounting, stock and sales.</p>
          </div>
          <div className="flex gap-2">
            <a href={`${site.url}/timesheet-accountant`} target="_blank" rel="noreferrer" className={btn("secondary")}>
              Learn more
            </a>
            <Link href="/request-demo" className={btn("primary")}>
              Request demo
            </Link>
          </div>
        </div>
        <Panel title="Built for" flush>
          <ul className="divide-y divide-border">
            {timesheetSolutions.map((s) => (
              <li key={s.name} className="px-5 py-3">
                <p className="text-sm font-medium text-foreground">{s.name}</p>
                <p className="text-[13px] text-muted-foreground">{s.description}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </>
    );
  }

  const s = getService(slug);
  if (!s) notFound();
  const requestHref = `/portal/support/new?subject=${encodeURIComponent(`Service request: ${s.name}`)}`;

  return (
    <>
      <Back />
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground">{s.name}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{s.summary}</p>
        </div>
        <div className="flex gap-2">
          <a href={siteHref(`/services/${s.slug}`)} className={btn("secondary")}>
            Full details
          </a>
          <Link href={requestHref} className={btn("primary")}>
            Request this service
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Panel title="Overview">
            <p className="text-sm leading-relaxed text-muted-foreground">{s.overview}</p>
          </Panel>
          <Panel title="How we work" flush>
            <ol className="divide-y divide-border">
              {s.process.map((p, i) => (
                <li key={p.title} className="flex gap-4 px-5 py-3">
                  <span className="w-5 shrink-0 text-sm font-medium tabular-nums text-muted-foreground">{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{p.title}</p>
                    <p className="text-[13px] text-muted-foreground">{p.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="What's included">
            <ul className="space-y-2 text-sm text-muted-foreground">
              {s.capabilities.map((c) => (
                <li key={c} className="flex gap-2">
                  <span className="mt-2 size-1 shrink-0 rounded-full bg-plum-600" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Get started">
            <p className="text-sm text-muted-foreground">Send a request and our team will reply on the ticket to agree scope and pricing.</p>
            <Link href={requestHref} className={btn("primary", "sm", "mt-3")}>
              Request this service
            </Link>
          </Panel>
        </div>
      </div>
    </>
  );
}
