import type { Metadata } from "next";
import { CMS_FIELDS, cmsDefault, getCmsValue } from "@/lib/cms";
import { PageHeader } from "@/components/dashboard/kit";
import { SiteSettingsForm } from "@/components/admin/site-settings-form";

export const metadata: Metadata = { title: "Site settings" };
export const dynamic = "force-dynamic";

export default async function SiteSettingsPage() {
  const fields = CMS_FIELDS.filter((f) => f.group === "contact" || f.group === "social");
  const values = await Promise.all(fields.map((f) => getCmsValue(f.key)));
  const rows = fields.map((f, i) => ({
    key: f.key,
    label: f.label,
    placeholder: f.placeholder,
    group: f.group,
    value: values[i] ?? cmsDefault(f.key),
  }));

  return (
    <>
      <PageHeader title="Site settings" description="Contact details and social media links used across baciid.com." />
      <SiteSettingsForm
        contact={rows.filter((r) => r.group === "contact")}
        social={rows.filter((r) => r.group === "social")}
      />
    </>
  );
}
