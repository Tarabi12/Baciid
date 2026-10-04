import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { auth } from "@/auth";
import { getAccount, listServices, siteInfo, serviceTitle, type SiteState } from "@/lib/portal/data";
import { Panel, SummaryStrip, Table, THead, TBody, Th, Td, btn } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "Malware protection" };

const label: Record<SiteState, string> = {
  active: "Protected",
  pending: "Pending setup",
  inactive: "Inactive",
  not_included: "Not included",
};

export default async function MalwarePage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const sites = account ? await listServices(account.id, { type: "HOSTING", status: { not: "CANCELLED" } }) : [];
  const rows = sites.map((s) => ({ s, site: siteInfo(s), t: serviceTitle(s) }));

  const protectedCount = rows.filter((r) => r.site.malware === "active").length;
  const unprotected = rows.filter((r) => r.site.malware === "not_included").length;
  const addHref = `/portal/support/new?subject=${encodeURIComponent("Add malware protection")}`;

  if (rows.length === 0) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No websites to protect yet"
        description="Malware protection scans your website files and removes infections before they reach your visitors. It comes with your hosting plan."
        action={{ label: "Choose a hosting plan", href: "/portal/hosting/packages" }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <SummaryStrip
        items={[
          { label: "Websites", value: rows.length },
          { label: "Protected", value: protectedCount },
          { label: "Pending setup", value: rows.filter((r) => r.site.malware === "pending").length },
          { label: "Not protected", value: unprotected, tone: unprotected ? "warning" : "default" },
        ]}
      />

      <Panel
        title="Websites"
        description="Plans with malware protection scan your website files on the server and clean or quarantine infected files."
        actions={
          <Link href={addHref} className={btn("primary", "sm")}>
            Add malware protection
          </Link>
        }
        flush
      >
        <Table>
          <THead>
            <tr>
              <Th>Website</Th>
              <Th>Protection</Th>
              <Th className="hidden md:table-cell">Plan</Th>
              <Th className="text-right">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </THead>
          <TBody>
            {rows.map(({ s, site, t }) => (
              <tr key={s.id}>
                <Td>
                  <Link href={`/portal/hosting/${s.id}`} className="font-medium text-foreground hover:text-plum-600">
                    {site.domain ?? t.name}
                  </Link>
                </Td>
                <Td>
                  <StatusBadge status={site.malware} label={label[site.malware]} />
                </Td>
                <Td className="hidden text-muted-foreground md:table-cell">{t.detail}</Td>
                <Td className="text-right">
                  {site.malware === "not_included" ? (
                    <Link href={`/portal/support/new?subject=${encodeURIComponent(`Add malware protection: ${site.domain ?? t.name}`)}`} className={btn("secondary", "sm")}>
                      Add protection
                    </Link>
                  ) : (
                    <Link href={`/portal/hosting/${s.id}`} className={btn("ghost", "sm")}>
                      View
                    </Link>
                  )}
                </Td>
              </tr>
            ))}
          </TBody>
        </Table>
      </Panel>

      <p className="text-[12px] text-muted-foreground">
        Scan reports are available in your control panel once a site is live. If you think a site has been compromised,{" "}
        <Link href={`/portal/support/new?subject=${encodeURIComponent("Possible malware on my website")}`} className="font-medium text-plum-600 hover:underline">
          open an urgent ticket
        </Link>
        .
      </p>
    </div>
  );
}
