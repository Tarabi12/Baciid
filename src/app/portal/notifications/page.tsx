import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { markAllNotificationsReadAction } from "@/lib/portal/notifications";
import { getAccount } from "@/lib/portal/data";
import { formatDateTime, timeAgo } from "@/lib/format";
import { PageHeader, btn } from "@/components/dashboard/kit";
import { EmptyState } from "@/components/dashboard/empty-state";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Notifications" };

type Item = { id: string; title: string; body: string | null; read: boolean; createdAt: Date };

function group(items: Item[]) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const weekAgo = startOfToday.getTime() - 6 * 86_400_000;
  const groups: { label: string; items: Item[] }[] = [
    { label: "Today", items: [] },
    { label: "This week", items: [] },
    { label: "Earlier", items: [] },
  ];
  for (const n of items) {
    const t = n.createdAt.getTime();
    groups[t >= startOfToday.getTime() ? 0 : t >= weekAgo ? 1 : 2].items.push(n);
  }
  return groups.filter((g) => g.items.length > 0);
}

export default async function NotificationsPage() {
  const session = await auth();
  const account = session?.user ? await getAccount(session.user.id) : null;
  const notifications: Item[] = account
    ? await db.notification.findMany({
        where: { accountId: account.id },
        orderBy: { createdAt: "desc" },
        take: 100,
        select: { id: true, title: true, body: true, read: true, createdAt: true },
      })
    : [];
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <>
      <PageHeader
        title="Notifications"
        description={unread ? `${unread} unread` : "Billing, service and support updates for your account."}
        actions={
          unread > 0 ? (
            <form action={markAllNotificationsReadAction}>
              <button type="submit" className={btn("secondary")}>
                Mark all as read
              </button>
            </form>
          ) : undefined
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="We'll notify you here when an invoice is issued, a payment is confirmed, a service is activated or our team replies to a ticket."
        />
      ) : (
        <div className="space-y-6">
          {group(notifications).map((g) => (
            <section key={g.label}>
              <h2 className="mb-2 text-[12px] font-medium text-muted-foreground">{g.label}</h2>
              <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-surface">
                {g.items.map((n) => (
                  <li key={n.id} className={cn("relative flex gap-3 px-5 py-3.5", !n.read && "bg-plum-600/[0.03]")}>
                    {!n.read && <span className="absolute inset-y-0 left-0 w-[3px] bg-plum-600" aria-hidden />}
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm text-foreground", !n.read && "font-medium")}>{n.title}</p>
                      {n.body && <p className="mt-0.5 text-[13px] text-muted-foreground">{n.body}</p>}
                    </div>
                    <time className="shrink-0 text-[12px] text-muted-foreground" title={formatDateTime(n.createdAt)}>
                      {timeAgo(n.createdAt)}
                    </time>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
