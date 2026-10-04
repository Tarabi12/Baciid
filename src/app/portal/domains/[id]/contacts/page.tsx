import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getAccount, getOwnedService, domainName } from "@/lib/portal/data";
import { DetailList, Panel, btn } from "@/components/dashboard/kit";

export const metadata: Metadata = { title: "Domain contacts" };

export default async function DomainContactsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");
  const [service, account] = await Promise.all([getOwnedService(session.user.id, id, "DOMAIN"), getAccount(session.user.id)]);
  if (!service || !account) notFound();

  const domain = domainName(service);
  const contact = [
    { label: "Name", value: account.user.name || "—" },
    { label: "Organisation", value: account.company?.name || "—" },
    { label: "Email", value: account.user.email },
    { label: "Phone", value: account.user.phone || "—" },
    { label: "Country", value: account.company?.country || "—" },
  ];

  return (
    <div className="space-y-6">
      <Panel
        title="Registrant"
        description="The legal owner of the domain. Registries use this contact to confirm ownership and transfers."
        actions={
          <Link href="/portal/account" className={btn("secondary", "sm")}>
            Edit profile
          </Link>
        }
      >
        <DetailList items={contact} columns={3} />
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Administrative contact">
          <p className="text-sm text-muted-foreground">Same as registrant.</p>
        </Panel>
        <Panel title="Technical contact">
          <p className="text-sm text-muted-foreground">Baciid Enterprise manages technical changes for {domain}.</p>
        </Panel>
      </div>

      <p className="text-[12px] text-muted-foreground">
        Contacts follow your account profile. To register the domain to a different person or organisation,{" "}
        <Link href={`/portal/support/new?subject=${encodeURIComponent(`Contact change: ${domain}`)}`} className="font-medium text-plum-700 hover:underline">
          open a ticket
        </Link>
        .
      </p>
    </div>
  );
}
