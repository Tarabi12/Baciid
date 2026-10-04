import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { formatDateTime, timeAgo } from "@/lib/format";
import { Panel, Table, THead, TBody, Th, Td } from "@/components/dashboard/kit";
import { PasswordForm } from "@/components/portal/settings-forms";

export const metadata: Metadata = { title: "Security" };

/** A readable "Chrome on Windows" from a user-agent string. */
function describeAgent(ua?: string | null): string {
  if (!ua) return "Unknown device";
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Firefox\//.test(ua)
          ? "Firefox"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad/.test(ua)
        ? "iOS"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "unknown OS";
  return `${browser} on ${os}`;
}

export default async function AccountSecurityPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const [events, h] = await Promise.all([
    userId
      ? db.loginEvent.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, ip: true, userAgent: true, createdAt: true } })
      : Promise.resolve([]),
    headers(),
  ]);
  const currentAgent = h.get("user-agent");

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel title="Password" description="Use at least 8 characters. Avoid passwords you use on other sites.">
          <PasswordForm />
        </Panel>
        <div className="space-y-6">
          <Panel title="Current session">
            <p className="text-sm font-medium text-foreground">{describeAgent(currentAgent)}</p>
            <p className="mt-0.5 text-[13px] text-muted-foreground">Signed in as {session?.user?.email}</p>
          </Panel>
          <Panel title="Two-step verification">
            <p className="text-sm text-muted-foreground">
              Not available yet. We&apos;ll let you know when you can add a second sign-in step to your account.
            </p>
          </Panel>
        </div>
      </div>

      <Panel title="Recent sign-ins" description="If you don't recognise a sign-in, change your password straight away." flush>
        {events.length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted-foreground">Sign-ins are recorded from now on and will appear here.</p>
        ) : (
          <Table>
            <THead>
              <tr>
                <Th>Device</Th>
                <Th className="hidden sm:table-cell">IP address</Th>
                <Th className="text-right">When</Th>
              </tr>
            </THead>
            <TBody>
              {events.map((e) => (
                <tr key={e.id}>
                  <Td className="text-foreground">{describeAgent(e.userAgent)}</Td>
                  <Td className="hidden font-mono text-[12px] text-muted-foreground sm:table-cell">{e.ip ?? "—"}</Td>
                  <Td className="whitespace-nowrap text-right text-muted-foreground">
                    <span title={formatDateTime(e.createdAt)}>{timeAgo(e.createdAt)}</span>
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        )}
      </Panel>
    </div>
  );
}
