import { db } from "@/lib/db";
import * as api from "@/lib/twentyi/api";
import { getPlanMap } from "@/lib/twentyi/plan-map";

export type ProvisionOutcome = { serviceId: string; label: string; ok: boolean; message: string; packageId?: string };

const stripDomainLabel = (label: string) => label.replace(/\s*\(domain\)\s*$/i, "").trim().toLowerCase();

/**
 * After an order is paid, create a 20i package for each new hosting service in it.
 * Needs: 20i configured, the plan mapped to a 20i package type (Infrastructure →
 * Plan mapping) and a domain (from the same order or the customer's account).
 * Anything that can't be provisioned stays in the Provisioning queue with the reason.
 */
export async function autoProvisionOrder(orderId: string, actorId: string | null): Promise<ProvisionOutcome[]> {
  if (!api.isConfigured()) return [];

  const services = await db.customerService.findMany({
    where: {
      type: "HOSTING",
      orderItem: { orderId },
      OR: [{ hostingProduct: null }, { hostingProduct: { providerReference: null } }],
    },
    select: { id: true, label: true, accountId: true, orderItem: { select: { reference: true, domain: true } } },
  });
  if (services.length === 0) return [];

  const [planMap, orderDomains] = await Promise.all([
    getPlanMap(),
    db.orderItem.findMany({ where: { orderId, type: "DOMAIN" }, select: { reference: true } }),
  ]);
  const domainsInOrder = orderDomains.map((d) => d.reference?.toLowerCase()).filter((d): d is string => Boolean(d));

  const results: ProvisionOutcome[] = [];
  for (const svc of services) {
    const plan = svc.orderItem?.reference ?? "";
    const type = planMap[plan];
    // The domain chosen at checkout wins; otherwise a domain bought in the same order.
    let domain = svc.orderItem?.domain?.toLowerCase() ?? domainsInOrder.shift() ?? null;
    if (!domain) {
      const owned = await db.customerService.findFirst({
        where: { accountId: svc.accountId, type: "DOMAIN", status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        select: { label: true },
      });
      domain = owned ? stripDomainLabel(owned.label) : null;
    }

    if (!type) {
      results.push({ serviceId: svc.id, label: svc.label, ok: false, message: `Plan "${plan || svc.label}" isn't mapped to a 20i package type yet.` });
      continue;
    }
    if (!domain) {
      results.push({ serviceId: svc.id, label: svc.label, ok: false, message: "No domain on the order or account — choose one when provisioning." });
      continue;
    }

    try {
      const packageId = await api.createPackage({ type, domain });
      await db.hostingProduct.upsert({
        where: { serviceId: svc.id },
        update: { providerReference: packageId, primaryDomain: domain, status: "ACTIVE" },
        create: { serviceId: svc.id, providerReference: packageId, primaryDomain: domain, status: "ACTIVE" },
      });
      await db.notification.create({
        data: { accountId: svc.accountId, title: `Your hosting for ${domain} is ready`, body: "Manage email, DNS and settings from your Websites page." },
      });
      results.push({ serviceId: svc.id, label: svc.label, ok: true, message: `Created on 20i for ${domain}.`, packageId });
    } catch (e) {
      results.push({ serviceId: svc.id, label: svc.label, ok: false, message: e instanceof Error ? e.message : "20i error" });
    }
  }

  await db.providerEvent
    .createMany({
      data: results.map((r) => ({
        action: "package.autoProvision",
        target: r.packageId ? `package:${r.packageId}` : `service:${r.serviceId}`,
        ok: r.ok,
        message: `${r.label}: ${r.message}`.slice(0, 500),
        actorId,
      })),
    })
    .catch(() => undefined);

  return results;
}
