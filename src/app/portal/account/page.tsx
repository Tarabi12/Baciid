import type { Metadata } from "next";
import { auth } from "@/auth";
import { getSettingsData } from "@/lib/portal/account";
import { Panel } from "@/components/dashboard/kit";
import { ProfileForm, CompanyForm } from "@/components/portal/settings-forms";

export const metadata: Metadata = { title: "Profile" };

export default async function AccountProfilePage() {
  const session = await auth();
  const data = session?.user ? await getSettingsData(session.user.id) : null;
  const company = data?.account?.company;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title="Personal details" description="The person responsible for this account.">
        <ProfileForm defaults={{ name: data?.name ?? "", email: data?.email ?? "", phone: data?.phone ?? "" }} />
      </Panel>
      <Panel title="Company" description="Shown on your invoices and used as the registrant for your domains.">
        <CompanyForm
          defaults={{
            company: company?.name ?? "",
            industry: company?.industry ?? "",
            country: company?.country ?? "Somalia",
            website: company?.website ?? "",
          }}
        />
      </Panel>
    </div>
  );
}
