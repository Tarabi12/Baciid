import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import {
  hostingPackages,
  vpsPackages,
  wordpressPackages,
  domainYearlyPrice,
  type HostingPackage,
} from "@/lib/content/hosting";

/* ------------------------------------------------------------------ */
/* Account                                                             */
/* ------------------------------------------------------------------ */

export async function getAccount(userId: string) {
  return db.customerAccount.findUnique({
    where: { userId },
    select: {
      id: true,
      createdAt: true,
      company: { select: { name: true, industry: true, country: true, website: true } },
      user: { select: { name: true, email: true, phone: true } },
    },
  });
}

export type Account = NonNullable<Awaited<ReturnType<typeof getAccount>>>;

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export const serviceSelect = {
  id: true,
  type: true,
  label: true,
  status: true,
  billingCycle: true,
  startsAt: true,
  renewsAt: true,
  autoRenew: true,
  cancelAtPeriodEnd: true,
  createdAt: true,
  orderItem: { select: { unitPrice: true, reference: true, order: { select: { currency: true } } } },
  hostingProduct: { select: { primaryDomain: true, providerReference: true } },
} satisfies Prisma.CustomerServiceSelect;

export type ServiceRow = Prisma.CustomerServiceGetPayload<{ select: typeof serviceSelect }>;
export type HostingPool = "shared" | "vps" | "wordpress";

/** The bare domain name for a DOMAIN service ("example.so"). */
export function domainName(s: { label: string }): string {
  return s.label.replace(/\s*\(domain\)\s*$/i, "").trim();
}

export function tldOf(domain: string): string {
  const i = domain.indexOf(".");
  return i >= 0 ? domain.slice(i) : "";
}

/** Match a HOSTING service to its catalogue plan (for specs and pricing). */
export function planFor(s: ServiceRow): (HostingPackage & { pool: HostingPool }) | null {
  if (s.type !== "HOSTING") return null;
  const pool: HostingPool = /vps/i.test(s.label) ? "vps" : /wordpress/i.test(s.label) ? "wordpress" : "shared";
  const list = pool === "vps" ? vpsPackages : pool === "wordpress" ? wordpressPackages : hostingPackages;
  const ref = s.orderItem?.reference ?? "";
  const plan =
    list.find((p) => p.id === ref) ??
    list.find((p) => s.label.toLowerCase().startsWith(p.name.toLowerCase()));
  return plan ? { ...plan, pool } : null;
}

/** Pull "15GB", "2 GB RAM" style limits out of a plan's feature list. */
export function planResources(plan: Pick<HostingPackage, "features" | "websites">) {
  const find = (re: RegExp) => plan.features.find((f) => re.test(f));
  const out: { label: string; value: string }[] = [{ label: "Websites", value: String(plan.websites) }];
  const storage = find(/(storage|disk)/i);
  if (storage) out.push({ label: "Storage", value: storage.match(/\d+\s?GB/i)?.[0] ?? storage });
  const ram = find(/RAM/);
  if (ram) out.push({ label: "Memory", value: ram.replace(/\s*RAM/, "") });
  const cpu = find(/vCPU/i);
  if (cpu) out.push({ label: "CPU", value: cpu });
  const bw = find(/bandwidth/i);
  if (bw) out.push({ label: "Bandwidth", value: bw.replace(/\s*Bandwidth/i, "") });
  const mail = find(/mailbox/i);
  if (mail) out.push({ label: "Mailboxes", value: mail.match(/\d+/)?.[0] ?? mail });
  return out;
}

export type SiteState = "active" | "pending" | "inactive" | "not_included";

/**
 * Website-level view of a HOSTING service: address, provisioning and the
 * security/email features its plan includes. "pending" means paid for but not
 * yet set up on the server.
 */
export function siteInfo(s: ServiceRow) {
  const plan = planFor(s);
  const features = plan?.features ?? [];
  const provisioned = Boolean(s.hostingProduct?.providerReference);
  const live = s.status === "ACTIVE";
  const state = (included: boolean): SiteState =>
    !included ? "not_included" : !live ? "inactive" : provisioned ? "active" : "pending";

  const mailboxLine = features.find((f) => /mailbox/i.test(f));
  const hasEmail = Boolean(mailboxLine) || features.some((f) => /email/i.test(f)) || plan?.pool === "shared";

  return {
    plan,
    domain: s.hostingProduct?.primaryDomain || null,
    provisioned,
    ssl: state(true),
    sslType: features.some((f) => /premium ssl/i.test(f)) ? "Premium SSL" : "Free SSL (Let's Encrypt)",
    malware: state(features.some((f) => /malware/i.test(f))),
    email: state(hasEmail),
    mailboxes: mailboxLine?.match(/\d+/)?.[0] ?? (hasEmail ? "Included" : null),
    backups: features.find((f) => /backup/i.test(f)) ?? null,
  };
}

/**
 * Status to show the customer. Paid hosting that isn't on the server yet reads
 * "Setting up" rather than "Active", so nobody thinks it's live before it is.
 */
export function displayStatus(s: Pick<ServiceRow, "type" | "status" | "hostingProduct">): { status: string; label?: string } {
  if (s.type === "HOSTING" && s.status === "ACTIVE" && !s.hostingProduct?.providerReference) {
    return { status: "provisioning", label: "Setting up" };
  }
  return { status: s.status };
}

export function servicePrice(s: ServiceRow): { minor: number; currency: string } {
  const currency = s.orderItem?.order.currency ?? "USD";
  if (s.orderItem?.unitPrice) return { minor: s.orderItem.unitPrice, currency };
  if (s.type === "DOMAIN") {
    return { minor: Math.round(domainYearlyPrice(tldOf(domainName(s))) * 100), currency };
  }
  const plan = planFor(s);
  return { minor: plan ? plan.priceYearly * 100 : 0, currency };
}

/** Display name and the package line under it. */
export function serviceTitle(s: ServiceRow): { name: string; detail: string } {
  if (s.type === "DOMAIN") return { name: domainName(s), detail: "Domain registration" };
  const plan = planFor(s);
  const pool = plan?.pool === "vps" ? "VPS hosting" : plan?.pool === "wordpress" ? "WordPress hosting" : "Shared hosting";
  return {
    name: s.hostingProduct?.primaryDomain || s.label,
    detail: plan ? `${pool} · ${plan.name} plan` : pool,
  };
}

export function serviceHref(s: { id: string; type: string }): string {
  return s.type === "DOMAIN" ? `/portal/domains/${s.id}` : `/portal/hosting/${s.id}`;
}

export async function listServices(accountId: string, where: Prisma.CustomerServiceWhereInput = {}) {
  return db.customerService.findMany({
    where: { accountId, ...where },
    orderBy: { createdAt: "desc" },
    select: serviceSelect,
  });
}

/** A single service owned by this user (null if not theirs). */
export async function getOwnedService(userId: string, id: string, type?: "DOMAIN" | "HOSTING") {
  return db.customerService.findFirst({
    where: { id, account: { userId }, ...(type ? { type } : {}) },
    select: serviceSelect,
  });
}

/* ------------------------------------------------------------------ */
/* Billing                                                             */
/* ------------------------------------------------------------------ */

export const invoiceSelect = {
  id: true,
  number: true,
  status: true,
  amount: true,
  currency: true,
  issuedAt: true,
  dueAt: true,
  paidAt: true,
  createdAt: true,
} satisfies Prisma.InvoiceSelect;

export type InvoiceRow = Prisma.InvoiceGetPayload<{ select: typeof invoiceSelect }>;

export type InvoiceState = "paid" | "overdue" | "unpaid" | "void" | "draft";

export function invoiceState(i: Pick<InvoiceRow, "status" | "dueAt">): InvoiceState {
  if (i.status === "PAID") return "paid";
  if (i.status === "VOID") return "void";
  if (i.status === "DRAFT") return "draft";
  if (i.status === "OVERDUE" || (i.dueAt && i.dueAt.getTime() < Date.now())) return "overdue";
  return "unpaid";
}

export async function listInvoices(accountId: string) {
  return db.invoice.findMany({ where: { accountId }, orderBy: { createdAt: "desc" }, select: invoiceSelect });
}

/* ------------------------------------------------------------------ */
/* Overview + activity                                                 */
/* ------------------------------------------------------------------ */

export type ActivityItem = {
  at: Date;
  kind: "order" | "payment" | "service" | "invoice" | "ticket";
  text: string;
  href?: string;
};

export async function getOverview(accountId: string) {
  const [services, invoices, openTickets, orders, payments, tickets] = await Promise.all([
    listServices(accountId),
    listInvoices(accountId),
    db.supportTicket.findMany({
      where: { accountId, status: { in: ["OPEN", "PENDING"] } },
      orderBy: { updatedAt: "desc" },
      select: { id: true, number: true, subject: true, status: true, updatedAt: true },
    }),
    db.order.findMany({
      where: { accountId },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, number: true, createdAt: true, total: true, currency: true },
    }),
    db.payment.findMany({
      where: { accountId, status: "SUCCEEDED" },
      orderBy: { updatedAt: "desc" },
      take: 8,
      select: { id: true, amount: true, currency: true, updatedAt: true, invoice: { select: { id: true, number: true } } },
    }),
    db.supportTicket.findMany({
      where: { accountId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, subject: true, createdAt: true },
    }),
  ]);

  const activity: ActivityItem[] = [];
  for (const o of orders) {
    activity.push({ at: o.createdAt, kind: "order", text: `Order ${o.number} placed` });
  }
  for (const p of payments) {
    activity.push({
      at: p.updatedAt,
      kind: "payment",
      text: `Payment received${p.invoice ? ` for invoice ${p.invoice.number}` : ""}`,
      href: p.invoice ? `/portal/invoices/${p.invoice.id}` : undefined,
    });
  }
  for (const s of services) {
    if (!s.startsAt) continue;
    activity.push({
      at: s.startsAt,
      kind: "service",
      text: s.type === "DOMAIN" ? `Domain ${domainName(s)} registered` : `${serviceTitle(s).detail} activated`,
      href: serviceHref(s),
    });
  }
  for (const i of invoices.slice(0, 8)) {
    activity.push({
      at: i.issuedAt ?? i.createdAt,
      kind: "invoice",
      text: `Invoice ${i.number} issued`,
      href: `/portal/invoices/${i.id}`,
    });
  }
  for (const t of tickets) {
    activity.push({ at: t.createdAt, kind: "ticket", text: `Ticket opened: ${t.subject}`, href: `/portal/support/${t.id}` });
  }
  activity.sort((a, b) => b.at.getTime() - a.at.getTime());

  return { services, invoices, openTickets, activity: activity.slice(0, 8) };
}

/* ------------------------------------------------------------------ */
/* Search                                                              */
/* ------------------------------------------------------------------ */

export async function searchAccount(accountId: string, q: string) {
  const contains = { contains: q, mode: "insensitive" as const };
  const [services, invoices, tickets] = await Promise.all([
    db.customerService.findMany({ where: { accountId, label: contains }, take: 10, select: serviceSelect }),
    db.invoice.findMany({ where: { accountId, number: contains }, take: 10, select: invoiceSelect }),
    db.supportTicket.findMany({
      where: { accountId, OR: [{ subject: contains }, { number: contains }] },
      take: 10,
      select: { id: true, number: true, subject: true, status: true },
    }),
  ]);
  return { services, invoices, tickets };
}
