import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@/lib/content/services";
import { site } from "@/lib/site";
import { Icon } from "@/components/ui/icon";
import { PageHeader, Panel, btn } from "@/components/dashboard/kit";

export const metadata: Metadata = { title: "Baciid services" };

export default function ExplorePage() {
  return (
    <>
      <PageHeader
        title="Baciid services"
        description="Beyond hosting and domains, our team helps you run and grow the business. Request any service from here and it's handled on your account."
      />

      <Panel flush>
        <ul className="divide-y divide-border">
          {services.map((s) => (
            <li key={s.slug} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-foreground">
                <Icon name={s.icon} className="size-[18px]" />
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/portal/explore/${s.slug}`} className="text-[15px] font-semibold text-foreground hover:text-plum-600">
                  {s.name}
                </Link>
                <p className="mt-0.5 text-[13px] text-muted-foreground">{s.tagline}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/portal/explore/${s.slug}`} className={btn("secondary", "sm")}>
                  Details
                </Link>
                <Link href={`/portal/support/new?subject=${encodeURIComponent(`Service request: ${s.name}`)}`} className={btn("primary", "sm")}>
                  Request
                </Link>
              </div>
            </li>
          ))}
          <li className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface-muted text-[13px] font-semibold text-foreground">
              TS
            </span>
            <div className="min-w-0 flex-1">
              <Link href="/portal/explore/timesheet-accountant" className="text-[15px] font-semibold text-foreground hover:text-plum-600">
                Timesheet Accountant
              </Link>
              <p className="mt-0.5 text-[13px] text-muted-foreground">Accounting, inventory and sales software for retail, restaurants and services.</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <a href={`${site.url}/timesheet-accountant`} target="_blank" rel="noreferrer" className={btn("secondary", "sm")}>
                Learn more
              </a>
              <Link href="/request-demo" className={btn("primary", "sm")}>
                Request demo
              </Link>
            </div>
          </li>
        </ul>
      </Panel>
    </>
  );
}
