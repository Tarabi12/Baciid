import type { Metadata } from "next";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { readPreferences } from "@/lib/portal/preferences";
import { Panel } from "@/components/dashboard/kit";
import { PreferencesForm } from "@/components/portal/settings-forms";

export const metadata: Metadata = { title: "Preferences" };

export default async function AccountPreferencesPage() {
  const session = await auth();
  const user = session?.user
    ? await db.user.findUnique({ where: { id: session.user.id }, select: { preferences: true, email: true } })
    : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Panel title="Email notifications" description={`Sent to ${user?.email ?? "your account email"}.`}>
        <PreferencesForm defaults={readPreferences(user?.preferences)} />
      </Panel>
      <Panel title="Always on">
        <p className="text-sm text-muted-foreground">
          Security alerts, password changes and messages about your account&apos;s legal or billing status are always sent, whatever you choose here.
        </p>
      </Panel>
    </div>
  );
}
