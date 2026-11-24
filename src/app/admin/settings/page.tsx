import type { Metadata } from "next";
import { CMS_FIELDS, cmsDefault, getCmsValue } from "@/lib/cms";
import { PageHeader } from "@/components/dashboard/kit";
import { SiteSettingsForm } from "@/components/admin/site-settings-form";
import { PromoForm } from "@/components/admin/promo-form";
import { parsePromo, PROMO_KEY } from "@/lib/promo";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Site settings" };
export const dynamic = "force-dynamic";

export default async function SiteSettingsPage() {
  const fields = CMS_FIELDS.filter((f) => f.group === "contact" || f.group === "social");
  const [values, promoRaw] = await Promise.all([
    Promise.all(fields.map((f) => getCmsValue(f.key))),
    getCmsValue(PROMO_KEY),
  ]);
  const rows = fields.map((f, i) => ({
    key: f.key,
    label: f.label,
    placeholder: f.placeholder,
    group: f.group,
    value: values[i] ?? cmsDefault(f.key),
  }));

  return (
    <>
      <PageHeader title="Site settings" description="Contact details, social media links and the promotion popup on baciid.com." />
      <SiteSettingsForm
        contact={rows.filter((r) => r.group === "contact")}
        social={rows.filter((r) => r.group === "social")}
      />
      <div className="mt-6">
        <PromoForm promo={parsePromo(promoRaw)} siteUrl={site.url.endsWith("/") ? site.url.slice(0, -1) : site.url} />
      </div>
    </>
  );
}
