import type { Metadata } from "next";
import { auth } from "@/auth";
import { getAccount, listServices, serviceTitle } from "@/lib/portal/data";
import { PageHeader, Panel } from "@/components/dashboard/kit";
import { SupportTabs } from "@/components/portal/section-tabs";
import { NewTicketForm } from "@/components/portal/new-ticket-form";

export const metadata: Metadata = { title: "Open a ticket" };

export default async function NewTicketPage({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const { subject } = await searchParams;
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const services = account ? await listServices(account.id) : [];

  return (
    <>
      <PageHeader title="Support" description="Talk to the Baciid team about your services, billing or anything else." />
      <SupportTabs active="new" />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <Panel title="New ticket" description="The more detail you give, the faster we can help.">
          <NewTicketForm defaultSubject={subject?.slice(0, 140) ?? ""} services={services.map((s) => serviceTitle(s).name)} />
        </Panel>
        <Panel title="Helpful details">
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>The domain or service affected</li>
            <li>When the problem started</li>
            <li>The exact error message, if any</li>
            <li>Steps you&apos;ve already tried</li>
          </ul>
        </Panel>
      </div>
    </>
  );
}
