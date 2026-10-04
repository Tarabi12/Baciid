import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getOwnedService, domainName } from "@/lib/portal/data";
import { getDnsRecords } from "@/lib/services/domains";
import { Notice, Panel } from "@/components/dashboard/kit";
import { NameserverForm } from "@/components/portal/nameserver-form";

export const metadata: Metadata = { title: "Nameservers" };

export default async function NameserversPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const service = await getOwnedService(session.user.id, id, "DOMAIN");
  if (!service) notFound();

  const domain = domainName(service);
  let current: string[] = [];
  try {
    current = (await getDnsRecords(domain))
      .filter((r) => r.type === "NS")
      .map((r) => r.value.replace(/\.$/, ""));
  } catch {
    current = [];
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Panel title="Current nameservers">
          {current.length > 0 ? (
            <ul className="space-y-1.5">
              {current.map((ns) => (
                <li key={ns} className="font-mono text-[13px] text-foreground">
                  {ns}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              {domain} uses Baciid&apos;s default nameservers, so DNS records are managed here in your portal.
            </p>
          )}
        </Panel>

        <Panel title="Change nameservers" description="Use custom nameservers if your DNS is hosted with another provider, such as Cloudflare.">
          <NameserverForm serviceId={service.id} current={current} />
        </Panel>
      </div>

      <div>
        <Notice tone="warning" title="Before you change nameservers">
          Once the domain points elsewhere, DNS records in this portal stop applying. Copy any records you need (website, email) to the new provider first.
        </Notice>
      </div>
    </div>
  );
}
