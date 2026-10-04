import type { Metadata } from "next";
import { auth } from "@/auth";
import { getSettingsData } from "@/lib/portal/account";
import { PageHeading } from "@/components/dashboard/page-heading";
import { ProfileForm, CompanyForm, PasswordForm } from "@/components/portal/settings-forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  const data = session?.user ? await getSettingsData(session.user.id) : null;
  const company = data?.account?.company;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading title="Settings" description="Manage your profile and company details." />

      <div className="space-y-6">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <h2 className="mb-1 font-display text-lg font-semibold text-foreground">Profile</h2>
          <p className="mb-6 text-sm text-muted-foreground">Your personal account details.</p>
          <ProfileForm
            defaults={{
              name: data?.name ?? "",
              email: data?.email ?? "",
              phone: data?.phone ?? "",
            }}
          />
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <h2 className="mb-1 font-display text-lg font-semibold text-foreground">Company</h2>
          <p className="mb-6 text-sm text-muted-foreground">
            Used on invoices and for service records.
          </p>
          <CompanyForm
            defaults={{
              company: company?.name ?? "",
              industry: company?.industry ?? "",
              country: company?.country ?? "Somalia",
              website: company?.website ?? "",
            }}
          />
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <h2 className="mb-1 font-display text-lg font-semibold text-foreground">Password</h2>
          <p className="mb-6 text-sm text-muted-foreground">Change your account password.</p>
          <PasswordForm />
        </section>
      </div>
    </div>
  );
}
