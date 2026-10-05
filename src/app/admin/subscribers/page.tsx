import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { PageHeader, Panel, SummaryStrip, Table, THead, TBody, Th, Td } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "Subscribers" };
export const dynamic = "force-dynamic";

export default async function SubscribersPage() {
  const subscribers = await db.newsletterSubscriber.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    select: { id: true, email: true, subscribed: true, source: true, createdAt: true, unsubscribedAt: true },
  });
  const active = subscribers.filter((s) => s.subscribed).length;
  const last30 = subscribers.filter((s) => s.createdAt.getTime() > Date.now() - 30 * 86_400_000).length;

  return (
    <>
      <PageHeader title="Subscribers" description="People who signed up for the newsletter from the website footer." />
      {subscribers.length === 0 ? (
        <EmptyState icon={Mail} title="No subscribers yet" description="Sign-ups from the footer form on baciid.com appear here." />
      ) : (
        <div className="space-y-6">
          <SummaryStrip
            items={[
              { label: "Subscribed", value: active },
              { label: "New in 30 days", value: last30 },
              { label: "Unsubscribed", value: subscribers.length - active },
              { label: "Total sign-ups", value: subscribers.length },
            ]}
          />
          <Panel flush>
            <Table>
              <THead>
                <tr>
                  <Th>Email</Th>
                  <Th>Status</Th>
                  <Th className="hidden sm:table-cell">Signed up</Th>
                  <Th className="hidden md:table-cell">Source</Th>
                </tr>
              </THead>
              <TBody>
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <Td className="font-medium text-foreground">{s.email}</Td>
                    <Td>
                      <StatusBadge status={s.subscribed ? "active" : "cancelled"} label={s.subscribed ? "Subscribed" : "Unsubscribed"} />
                    </Td>
                    <Td className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">{formatDateTime(s.createdAt)}</Td>
                    <Td className="hidden capitalize text-muted-foreground md:table-cell">{s.source ?? "—"}</Td>
                  </tr>
                ))}
              </TBody>
            </Table>
          </Panel>
        </div>
      )}
    </>
  );
}
