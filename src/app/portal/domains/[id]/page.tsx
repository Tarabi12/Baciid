import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getOwnedService, domainName, servicePrice, tldOf } from "@/lib/portal/data";
import { toggleAutoRenewAction, toggleCancelAction } from "@/lib/portal/service-actions";
import { formatDate, money } from "@/lib/format";
import { DetailList, Panel, RowLink, btn } from "@/components/dashboard/kit";

export const metadata: Metadata = { title: "Domain overview" };

export default async function DomainOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const service = await getOwnedService(session.user.id, id, "DOMAIN");
  if (!service) notFound();

  const name = domainName(service);
  const price = servicePrice(service);

  // Hosting on this account that serves this domain, if any.
  const hosting = await db.customerService.findFirst({
    where: { account: { userId: session.user.id }, type: "HOSTING", hostingProduct: { primaryDomain: name } },
    select: { id: true, label: true },
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Panel title="Registration">
          <DetailList
            items={[
              { label: "Domain", value: name },
              { label: "Extension", value: tldOf(name) || "—" },
              { label: "Registered", value: formatDate(service.startsAt ?? service.createdAt) },
              { label: "Expires", value: formatDate(service.renewsAt) },
              { label: "Term", value: service.billingCycle === "MONTHLY" ? "Monthly" : "1 year" },
              { label: "Renewal price", value: `${money(price.minor, price.currency)}/yr` },
            ]}
          />
        </Panel>

        <Panel title="Renewal settings">
          <div className="divide-y divide-border">
            <div className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Auto-renew</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {service.autoRenew
                    ? "On. This domain is marked to renew at the end of each term."
                    : "Off. You will need to renew this domain manually before it expires."}
                </p>
              </div>
              <form action={toggleAutoRenewAction}>
                <input type="hidden" name="serviceId" value={service.id} />
                <button type="submit" className={btn("secondary", "sm")}>
                  {service.autoRenew ? "Turn off" : "Turn on"}
                </button>
              </form>
            </div>
            <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">Let this domain expire</p>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {service.cancelAtPeriodEnd
                    ? `This domain will not be renewed and expires on ${formatDate(service.renewsAt)}.`
                    : "Stop renewing at the end of the current term. Your website and email on this domain stop working after expiry."}
                </p>
              </div>
              <form action={toggleCancelAction}>
                <input type="hidden" name="serviceId" value={service.id} />
                <button type="submit" className={btn(service.cancelAtPeriodEnd ? "secondary" : "danger", "sm")}>
                  {service.cancelAtPeriodEnd ? "Keep renewing" : "Don't renew"}
                </button>
              </form>
            </div>
          </div>
        </Panel>
      </div>

      <div className="space-y-6">
        <Panel title="Manage" flush>
          <div className="divide-y divide-border">
            <RowLink href={`/portal/domains/${service.id}/dns`} title="DNS records" meta="A, CNAME, MX and TXT records" />
            <RowLink href={`/portal/domains/${service.id}/nameservers`} title="Nameservers" meta="Point the domain to another provider" />
            <RowLink href={`/portal/domains/${service.id}/contacts`} title="Contacts" meta="Registrant and admin details" />
          </div>
        </Panel>

        <Panel title="Hosting">
          {hosting ? (
            <>
              <p className="text-sm text-muted-foreground">This domain is connected to one of your hosting plans.</p>
              <Link href={`/portal/hosting/${hosting.id}`} className={btn("secondary", "sm", "mt-3")}>
                Open hosting
              </Link>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                No website is hosted on this domain with Baciid yet. Add hosting to publish a site and create email addresses on {name}.
              </p>
              <Link href="/portal/hosting/packages" className={btn("secondary", "sm", "mt-3")}>
                Compare hosting plans
              </Link>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
