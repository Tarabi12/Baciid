import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { auth } from "@/auth";
import { getOwnedService, domainName } from "@/lib/portal/data";
import { renewServiceAction } from "@/lib/portal/service-actions";
import { formatDate, relativeDays } from "@/lib/format";
import { btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { PathTabs } from "@/components/dashboard/path-tabs";

export default async function DomainLayout({ params, children }: { params: Promise<{ id: string }>; children: ReactNode }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const service = await getOwnedService(session.user.id, id, "DOMAIN");
  if (!service) notFound();

  const name = domainName(service);
  const base = `/portal/domains/${service.id}`;

  return (
    <>
      <Link href="/portal/domains" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Domains
      </Link>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-[22px] font-semibold tracking-tight text-foreground">{name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
            <StatusBadge status={service.status} />
            {service.renewsAt && (
              <span>
                Expires {formatDate(service.renewsAt)} · {relativeDays(service.renewsAt)}
              </span>
            )}
            {service.cancelAtPeriodEnd && <span className="text-amber-700 dark:text-amber-400">Will not be renewed</span>}
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <a href={`http://${name}`} target="_blank" rel="noreferrer" className={btn("secondary")}>
            Visit site
          </a>
          <form action={renewServiceAction}>
            <input type="hidden" name="serviceId" value={service.id} />
            <button type="submit" className={btn("primary")}>
              Renew domain
            </button>
          </form>
        </div>
      </div>

      <PathTabs
        tabs={[
          { label: "Overview", href: base },
          { label: "DNS records", href: `${base}/dns` },
          { label: "Nameservers", href: `${base}/nameservers` },
          { label: "Contacts", href: `${base}/contacts` },
        ]}
      />

      {children}
    </>
  );
}
