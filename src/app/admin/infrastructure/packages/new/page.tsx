import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { db } from "@/lib/db";
import { listPackageTypes } from "@/lib/twentyi/api";
import { safe } from "@/lib/twentyi/safe";
import { customerName, provisioningQueue } from "@/lib/twentyi/queries";
import { getPlanMap } from "@/lib/twentyi/plan-map";
import { createPackageAction } from "@/lib/admin/infrastructure";
import { Notice, Panel, btn } from "@/components/dashboard/kit";
import { Flash } from "@/components/admin/flash";
import { SubmitButton } from "@/components/admin/submit-button";

export const metadata: Metadata = { title: "Create hosting package" };
export const dynamic = "force-dynamic";

const field =
  "mt-1.5 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15";

export default async function NewPackagePage({ searchParams }: { searchParams: Promise<{ service?: string; flash?: string; ok?: string }> }) {
  const sp = await searchParams;
  const [types, queue, planMap] = await Promise.all([safe(listPackageTypes), provisioningQueue(), getPlanMap()]);
  const service = sp.service ? queue.find((s) => s.id === sp.service) ?? null : null;

  // Suggest a domain: the service's own, else a domain the same customer bought.
  let suggestedDomain = service?.orderItem?.domain ?? service?.hostingProduct?.primaryDomain ?? "";
  if (service && !suggestedDomain) {
    const d = await db.customerService.findFirst({
      where: { accountId: service.account.id, type: "DOMAIN" },
      orderBy: { createdAt: "desc" },
      select: { label: true },
    });
    suggestedDomain = d?.label.replace(/\s*\(domain\)\s*$/i, "") ?? "";
  }

  const webTypes = (types.data ?? []).filter((t) => t.platform !== "virtual");
  const wantsWp = service ? /wordpress/i.test(service.label) : false;
  // Prefer the type mapped to the customer's plan (Plan mapping tab), then a platform match.
  const mappedType = service?.orderItem?.reference ? planMap[service.orderItem.reference] : undefined;
  const defaultType =
    (mappedType && webTypes.some((t) => t.id === mappedType) ? mappedType : undefined) ??
    webTypes.find((t) => (wantsWp ? t.platform === "wordpress" : t.platform === "linux"))?.id ??
    webTypes[0]?.id;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/infrastructure/packages" className="mb-4 inline-flex items-center gap-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Packages
      </Link>
      <Flash flash={sp.flash} ok={sp.ok} />

      {types.error && (
        <div className="mb-6">
          <Notice tone="danger" title="Couldn't load package types">
            {types.error}
          </Notice>
        </div>
      )}

      <form action={createPackageAction} className="space-y-6">
        <Panel title="New hosting package" description="Creates the package on 20i. It is billed to the reseller account.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-[13px] font-medium text-foreground sm:col-span-2">
              Customer service
              <select name="serviceId" defaultValue={service?.id ?? ""} className={field}>
                <option value="">Not linked to a customer (internal use)</option>
                {queue.map((s) => (
                  <option key={s.id} value={s.id}>
                    {customerName(s.account)} — {s.label}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[12px] font-normal text-muted-foreground">
                Linking marks the customer&apos;s hosting as set up and notifies them.
              </span>
            </label>

            <label className="block text-[13px] font-medium text-foreground">
              Package type
              <select name="type" defaultValue={defaultType} required className={field}>
                {webTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-[13px] font-medium text-foreground">
              Primary domain
              <input name="domain" required defaultValue={suggestedDomain} placeholder="example.so" className={`${field} font-mono`} />
            </label>

            <label className="block text-[13px] font-medium text-foreground sm:col-span-2">
              Extra domains <span className="font-normal text-muted-foreground">(optional)</span>
              <input name="extraDomains" placeholder="example.com, www.example.net" className={`${field} font-mono`} />
            </label>
          </div>
        </Panel>

        <div className="flex items-center gap-3">
          <SubmitButton pendingLabel="Creating on 20i…">Create package</SubmitButton>
          <Link href="/admin/infrastructure/packages" className={btn("ghost")}>
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
