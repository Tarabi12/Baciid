import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { markAllNotificationsReadAction } from "@/lib/portal/notifications";
import { PageHeading } from "@/components/dashboard/page-heading";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Notifications" };

async function getNotifications(userId: string) {
  try {
    const account = await db.customerAccount.findUnique({ where: { userId }, select: { id: true } });
    if (!account) return [];
    return await db.notification.findMany({
      where: { accountId: account.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, title: true, body: true, read: true, createdAt: true },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);
}

export default async function NotificationsPage() {
  const session = await auth();
  const notifications = session?.user ? await getNotifications(session.user.id) : [];
  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8 flex items-end justify-between gap-4">
        <PageHeading title="Notifications" description="Account and billing alerts." />
        {hasUnread && (
          <form action={markAllNotificationsReadAction} className="mb-1 shrink-0">
            <Button type="submit" variant="outline" size="sm">Mark all as read</Button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
            <Bell className="size-6" strokeWidth={1.8} />
          </span>
          <p className="mt-4 text-sm text-muted-foreground">You have no notifications yet.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`flex items-start gap-3 rounded-2xl border p-4 shadow-[var(--shadow-soft)] ${n.read ? "border-border bg-surface" : "border-plum-600/30 bg-plum-600/5"}`}
            >
              <span className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${n.read ? "bg-surface-muted text-muted-foreground" : "bg-plum-600/12 text-plum-700"}`}>
                <Bell className="size-[18px]" strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-foreground">{n.title}</p>
                  {!n.read && <span className="size-2 shrink-0 rounded-full bg-plum-600" aria-label="Unread" />}
                </div>
                {n.body && <p className="mt-0.5 text-sm text-muted-foreground">{n.body}</p>}
                <p className="mt-1 text-xs text-muted-foreground">{formatDate(n.createdAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
