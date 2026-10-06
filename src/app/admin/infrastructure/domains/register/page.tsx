import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { getBalance, getDomainPeriods } from "@/lib/twentyi/api";
import { safe } from "@/lib/twentyi/safe";
import { registerDomainAction } from "@/lib/admin/infrastructure";
import { Notice, Panel, btn } from "@/components/dashboard/kit";
import { Flash } from "@/components/admin/flash";
import { SubmitButton } from "@/components/admin/submit-button";

export const metadata: Metadata = { title: "Register domain" };
export const dynamic = "force-dynamic";

const COUNTRY_CODES: Record<string, string> = {
  somalia: "SO",
  somaliland: "SO",
  kenya: "KE",
  ethiopia: "ET",
  djibouti: "DJ",
  "united arab emirates": "AE",
  uae: "AE",
  "united kingdom": "GB",
  uk: "GB",
  "united states": "US",
  usa: "US",
  turkey: "TR",
  egypt: "EG",
};

/** "+252 61 756 1444" -> "+252.617561444" (the registry format). */
function registryPhone(raw?: string | null): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("252")) return `+252.${digits.slice(3)}`;
  if (digits.startsWith("0")) return `+252.${digits.slice(1)}`;
  return `+${digits.slice(0, 3)}.${digits.slice(3)}`;
}

const field =
  "mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

export default async function RegisterDomainPage({ searchParams }: { searchParams: Promise<{ service?: string; domain?: string; flash?: string; ok?: string }> }) {
  const sp = await searchParams;
  const service = sp.service
    ? await db.customerService.findFirst({
        where: { id: sp.service, type: "DOMAIN" },
        select: {
          id: true,
          label: true,
          account: { select: { company: { select: { name: true, country: true } }, user: { select: { name: true, email: true, phone: true } } } },
        },
      })
    : null;
  const [balance, periods] = await Promise.all([safe(getBalance), safe(getDomainPeriods)]);

  const domain = service?.label.replace(/\s*\(domain\)\s*$/i, "").toLowerCase() ?? sp.domain?.toLowerCase() ?? "";
  const tld = domain.slice(domain.indexOf("."));
  const years = periods.data?.[tld] ?? [1, 2, 3, 4, 5];
  const country = service?.account.company?.country?.toLowerCase().trim() ?? "somalia";

  return (
    <div className="max-w-3xl">
      <Link href="/admin/infrastructure/domains" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Domains
      </Link>
      <Flash flash={sp.flash} ok={sp.ok} />

      <div className="mb-6">
        <Notice
          tone={balance.data != null && Number(balance.data) <= 0 ? "warning" : "info"}
          title={`Reseller balance: ${balance.data ?? "unknown"}`}
        >
          Registration is charged to your 20i balance. Top up at my.20i.com first if the balance is low, or the registry will refuse it.
        </Notice>
      </div>

      <form action={registerDomainAction} className="space-y-6">
        <input type="hidden" name="serviceId" value={service?.id ?? ""} />

        <Panel title="Domain">
          <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
            <label className="block text-[13px] font-medium text-foreground">
              Domain name
              <input name="domain" required defaultValue={domain} placeholder="example.so" className={`${field} font-mono`} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              Years
              <select name="years" defaultValue="1" className={field}>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y} year{y === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-foreground">
            <input type="checkbox" name="privacy" defaultChecked className="size-4 accent-plum-600" />
            WHOIS privacy (hide the owner&apos;s details where the registry allows it)
          </label>
        </Panel>

        <Panel title="Registrant" description="The legal owner of the domain. Pre-filled from the customer's account; check before registering.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-[13px] font-medium text-foreground">
              Full name
              <input name="name" required defaultValue={service?.account.user.name ?? ""} className={field} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              Organisation <span className="font-normal text-muted-foreground">(optional)</span>
              <input name="organisation" defaultValue={service?.account.company?.name ?? ""} className={field} />
            </label>
            <label className="block text-[13px] font-medium text-foreground sm:col-span-2">
              Street address
              <input name="address" required placeholder="Street, district" className={field} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              City
              <input name="city" required placeholder="Mogadishu" className={field} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              Region / state
              <input name="sp" required placeholder="Banadir" className={field} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              Postcode <span className="font-normal text-muted-foreground">(optional)</span>
              <input name="pc" placeholder="00000" className={field} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              Country code
              <input name="cc" required maxLength={2} defaultValue={COUNTRY_CODES[country] ?? "SO"} className={`${field} uppercase`} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              Phone
              <input name="telephone" required defaultValue={registryPhone(service?.account.user.phone)} placeholder="+252.617561444" className={`${field} font-mono`} />
            </label>
            <label className="block text-[13px] font-medium text-foreground">
              Email
              <input name="email" type="email" required defaultValue={service?.account.user.email ?? ""} className={field} />
            </label>
          </div>
        </Panel>

        <Panel title="Nameservers" description="Leave empty to use 20i's default nameservers (needed for the DNS and email tools in the client area).">
          <input name="nameservers" placeholder="ns1.example.com, ns2.example.com" className={`${field} font-mono`} />
        </Panel>

        <div className="flex items-center gap-3">
          <SubmitButton pendingLabel="Registering…">Register domain</SubmitButton>
          <Link href="/admin/infrastructure/domains" className={btn("ghost")}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
