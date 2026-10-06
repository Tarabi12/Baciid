import { db } from "@/lib/db";

const customerSelect = {
  id: true,
  label: true,
  status: true,
  createdAt: true,
  orderItem: { select: { reference: true, domain: true } },
  hostingProduct: { select: { primaryDomain: true, providerReference: true } },
  account: { select: { id: true, company: { select: { name: true } }, user: { select: { name: true, email: true } } } },
} as const;

export function customerName(a: { company: { name: string } | null; user: { name: string | null; email: string } }) {
  return a.company?.name || a.user.name || a.user.email;
}

/** Paid hosting services that don't have a 20i package yet. */
export function provisioningQueue() {
  return db.customerService.findMany({
    where: {
      type: "HOSTING",
      status: { in: ["ACTIVE", "PENDING"] },
      OR: [{ hostingProduct: null }, { hostingProduct: { providerReference: null } }],
    },
    orderBy: { createdAt: "asc" },
    select: customerSelect,
  });
}

/** Map of 20i package id -> the customer service it is linked to. */
export async function linkedServices() {
  const rows = await db.customerService.findMany({
    where: { hostingProduct: { providerReference: { not: null } } },
    select: customerSelect,
  });
  return new Map(rows.map((r) => [r.hostingProduct!.providerReference!, r]));
}

export type QueueRow = Awaited<ReturnType<typeof provisioningQueue>>[number];

/** Domain services sold to customers (registration happens at the registrar). */
export function domainServices() {
  return db.customerService.findMany({
    where: { type: "DOMAIN", status: { in: ["ACTIVE", "PENDING"] } },
    orderBy: { createdAt: "desc" },
    select: { id: true, label: true, status: true, renewsAt: true, createdAt: true, account: customerSelect.account },
  });
}
