import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { Panel, Table, THead, TBody, Th, Td } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/dashboard/empty-state";

export const metadata: Metadata = { title: "Infrastructure activity" };
export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const events = await db.providerEvent.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const actorIds = Array.from(new Set(events.map((e) => e.actorId).filter((x): x is string => Boolean(x))));
  const actors = actorIds.length
    ? await db.user.findMany({ where: { id: { in: actorIds } }, select: { id: true, name: true, email: true } })
    : [];
  const who = new Map(actors.map((a) => [a.id, a.name || a.email]));

  if (events.length === 0) {
    return <EmptyState title="No activity yet" description="Every change made to 20i from this admin is recorded here with who made it and whether it succeeded." />;
  }

  return (
    <Panel flush>
      <Table>
        <THead>
          <tr>
            <Th>When</Th>
            <Th>Action</Th>
            <Th>Result</Th>
            <Th className="hidden md:table-cell">By</Th>
          </tr>
        </THead>
        <TBody>
          {events.map((e) => (
            <tr key={e.id}>
              <Td className="whitespace-nowrap text-muted-foreground">{formatDateTime(e.createdAt)}</Td>
              <Td>
                <span className="block text-foreground">{e.message}</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {e.action}
                  {e.target ? ` · ${e.target}` : ""}
                </span>
              </Td>
              <Td>
                <StatusBadge status={e.ok ? "succeeded" : "failed"} label={e.ok ? "OK" : "Failed"} />
              </Td>
              <Td className="hidden text-muted-foreground md:table-cell">{e.actorId ? who.get(e.actorId) ?? "—" : "—"}</Td>
            </tr>
          ))}
        </TBody>
      </Table>
    </Panel>
  );
}
