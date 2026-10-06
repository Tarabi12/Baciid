"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin, isAdmin } from "@/lib/auth/roles";
import * as api from "@/lib/twentyi/api";
import { adminHref } from "@/lib/hosts";

/**
 * Admin actions against the 20i reseller account. Every action:
 *  - requires staff (destructive ones require ADMIN/SUPERADMIN),
 *  - is written to ProviderEvent (the Activity tab),
 *  - redirects back with a flash message (?flash=…&ok=1|0).
 */

const BASE = "/admin/infrastructure";

async function requireStaff(adminOnly = false) {
  const session = await auth();
  const role = session?.user?.role;
  if (!session?.user || !canAccessAdmin(role) || (adminOnly && !isAdmin(role))) {
    redirect(adminHref(`/infrastructure?flash=${encodeURIComponent("You don't have permission for that action.")}&ok=0`));
  }
  return session.user;
}

async function log(actorId: string, action: string, target: string | null, ok: boolean, message: string) {
  try {
    await db.providerEvent.create({ data: { action, target, ok, message: message.slice(0, 500), actorId } });
  } catch {
    // Logging must never block the action itself.
  }
}

function back(path: string, ok: boolean, message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  // Absolute admin URL so the redirect works on manage.baciid.com and locally.
  redirect(adminHref(`${path.replace(/^\/admin/, "")}${sep}flash=${encodeURIComponent(message)}&ok=${ok ? 1 : 0}`));
}

/** Run a 20i call, log it, and redirect with the outcome. */
async function run(opts: {
  actorId: string;
  action: string;
  target: string | null;
  path: string;
  success: string;
  fn: () => Promise<unknown>;
  after?: () => Promise<void>;
}): Promise<never> {
  try {
    await opts.fn();
    if (opts.after) await opts.after();
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Unknown error";
    await log(opts.actorId, opts.action, opts.target, false, msg);
    back(opts.path, false, msg);
  }
  await log(opts.actorId, opts.action, opts.target, true, opts.success);
  revalidatePath(BASE, "layout");
  back(opts.path, true, opts.success);
}

const DOMAIN_RE = /^(?=.{3,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/i;

/* ------------------------------ Packages ------------------------------ */

async function linkService(serviceId: string, packageId: string, domain: string | null) {
  const service = await db.customerService.findUnique({
    where: { id: serviceId },
    select: { id: true, type: true, label: true, accountId: true, status: true },
  });
  if (!service || service.type !== "HOSTING") throw new Error("That service is not a hosting service.");

  await db.hostingProduct.upsert({
    where: { serviceId },
    update: { providerReference: packageId, ...(domain ? { primaryDomain: domain } : {}), status: "ACTIVE" },
    create: { serviceId, providerReference: packageId, primaryDomain: domain, status: "ACTIVE" },
  });
  await db.notification.create({
    data: {
      accountId: service.accountId,
      title: domain ? `Your hosting for ${domain} is ready` : "Your hosting is ready",
      body: "Server details are now available on your Websites page.",
    },
  });
}

export async function createPackageAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const type = Number(formData.get("type"));
  const domain = String(formData.get("domain") ?? "").trim().toLowerCase();
  const extra = String(formData.get("extraDomains") ?? "")
    .split(/[\s,]+/)
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
  const serviceId = String(formData.get("serviceId") ?? "") || null;
  const formPath = `${BASE}/packages/new${serviceId ? `?service=${serviceId}` : ""}`;

  if (!type) back(formPath, false, "Choose a package type.");
  if (!DOMAIN_RE.test(domain)) back(formPath, false, "Enter a valid primary domain, e.g. example.so");
  const bad = extra.find((d) => !DOMAIN_RE.test(d));
  if (bad) back(formPath, false, `"${bad}" is not a valid domain.`);

  let newId = "";
  try {
    newId = await api.createPackage({ type, domain, extraDomains: extra });
    if (serviceId) await linkService(serviceId, newId, domain);
  } catch (e) {
    let msg = e instanceof Error ? e.message : "Unknown error";
    // 409 from addWeb: the domain already has a package on 20i.
    if (e instanceof api.TwentyIError && e.status === 409) {
      const existing = (await api.listPackages().catch(() => [])).find((p) => p.names.map((n) => n.toLowerCase()).includes(domain));
      msg = existing
        ? `${domain} already has a hosting package on 20i (#${existing.id}). Open it from Packages instead of creating another.`
        : `20i says ${domain} is already in use on the platform (409 Conflict).`;
    }
    await log(user.id, "package.create", `domain:${domain}`, false, msg);
    back(formPath, false, msg);
  }
  await log(user.id, "package.create", `package:${newId}`, true, `Created package for ${domain}${serviceId ? " and linked it to the customer" : ""}`);
  revalidatePath(BASE, "layout");
  back(`${BASE}/packages/${newId}`, true, `Package created for ${domain}.`);
}

export async function linkServiceAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const packageId = String(formData.get("packageId") ?? "");
  const serviceId = String(formData.get("serviceId") ?? "");
  const domain = String(formData.get("domain") ?? "") || null;
  await run({
    actorId: user.id,
    action: "package.link",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}`,
    success: "Linked to the customer's hosting service.",
    fn: () => linkService(serviceId, packageId, domain),
  });
}

export async function unlinkServiceAction(formData: FormData): Promise<void> {
  const user = await requireStaff(true);
  const packageId = String(formData.get("packageId") ?? "");
  await run({
    actorId: user.id,
    action: "package.unlink",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}`,
    success: "Unlinked from the customer service.",
    fn: () => db.hostingProduct.updateMany({ where: { providerReference: packageId }, data: { providerReference: null } }),
  });
}

export async function setEnabledAction(formData: FormData): Promise<void> {
  const user = await requireStaff(true);
  const packageId = String(formData.get("packageId") ?? "");
  const enabled = formData.get("enabled") === "1";
  await run({
    actorId: user.id,
    action: enabled ? "package.unsuspend" : "package.suspend",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}?tab=settings`,
    success: enabled ? "Package re-enabled." : "Package suspended.",
    fn: () => api.setPackageEnabled(packageId, enabled),
    after: () =>
      db.hostingProduct
        .updateMany({ where: { providerReference: packageId }, data: { status: enabled ? "ACTIVE" : "SUSPENDED" } })
        .then(() => undefined),
  });
}

export async function changeTypeAction(formData: FormData): Promise<void> {
  const user = await requireStaff(true);
  const packageId = String(formData.get("packageId") ?? "");
  const typeRef = Number(formData.get("typeRef"));
  await run({
    actorId: user.id,
    action: "package.changeType",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}?tab=settings`,
    success: "Package type changed.",
    fn: () => api.changePackageType(packageId, typeRef),
  });
}

export async function deletePackageAction(formData: FormData): Promise<void> {
  const user = await requireStaff(true);
  const packageId = String(formData.get("packageId") ?? "");
  const expected = String(formData.get("expected") ?? "");
  const confirm = String(formData.get("confirm") ?? "").trim();
  if (!expected || confirm !== expected) {
    back(`${BASE}/packages/${packageId}?tab=settings`, false, `Type ${expected} exactly to confirm deletion.`);
  }
  await run({
    actorId: user.id,
    action: "package.delete",
    target: `package:${packageId}`,
    path: `${BASE}/packages`,
    success: `Package ${expected} deleted at 20i.`,
    fn: () => api.deletePackage(packageId),
    after: () =>
      db.hostingProduct
        .updateMany({ where: { providerReference: packageId }, data: { providerReference: null, status: "CANCELLED" } })
        .then(() => undefined),
  });
}

/* ------------------------------ Web settings ------------------------------ */

export async function setPhpVersionAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const packageId = String(formData.get("packageId") ?? "");
  const version = String(formData.get("version") ?? "");
  if (!(api.PHP_VERSIONS as readonly string[]).includes(version)) back(`${BASE}/packages/${packageId}?tab=settings`, false, "Unknown PHP version.");
  await run({
    actorId: user.id,
    action: "web.phpVersion",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}?tab=settings`,
    success: `PHP set to ${version.replace("php", "").replace(/^(\d)(\d)$/, "$1.$2")}.`,
    fn: () => api.setPhpVersion(packageId, version),
  });
}

export async function setForceSslAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const packageId = String(formData.get("packageId") ?? "");
  const value = formData.get("value") === "1";
  await run({
    actorId: user.id,
    action: "web.forceSSL",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}?tab=settings`,
    success: value ? "HTTPS is now enforced." : "HTTPS is no longer enforced.",
    fn: () => api.setForceSsl(packageId, value),
  });
}

export async function installWordpressAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const packageId = String(formData.get("packageId") ?? "");
  const domain = String(formData.get("domain") ?? "").toLowerCase();
  await run({
    actorId: user.id,
    action: "web.installWordpress",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}?tab=settings`,
    success: `WordPress installed on ${domain}. Finish setup at /wp-admin/install.php.`,
    fn: async () => {
      if (await api.hasWordpress(packageId)) throw new Error("WordPress is already installed on this package.");
      await api.installWordpress(packageId, domain);
    },
  });
}

/* ------------------------------ DNS ------------------------------ */

const DNS_FIELD: Record<string, string> = { A: "ip", AAAA: "ipv6", CNAME: "target", MX: "target", NS: "target", TXT: "txt" };

export async function addDnsAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const packageId = String(formData.get("packageId") ?? "");
  const type = String(formData.get("type") ?? "").toUpperCase();
  const host = String(formData.get("host") ?? "").trim();
  const value = String(formData.get("value") ?? "").trim();
  const pri = Number(formData.get("pri") ?? 10);
  const path = `${BASE}/packages/${packageId}?tab=dns`;

  if (!DNS_FIELD[type]) back(path, false, "Choose a record type.");
  if (!host) back(path, false, "Enter a host (use the domain itself for the root).");
  if (!value) back(path, false, "Enter a value.");

  const record: Record<string, string | number> = { host, [DNS_FIELD[type]]: value };
  if (type === "MX") record.pri = Number.isFinite(pri) ? pri : 10;

  await run({
    actorId: user.id,
    action: "dns.add",
    target: `package:${packageId}`,
    path,
    success: `${type} record added for ${host}.`,
    fn: () => api.addDnsRecord(packageId, type, record),
  });
}

export async function deleteDnsAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const packageId = String(formData.get("packageId") ?? "");
  const ref = String(formData.get("ref") ?? "");
  const label = String(formData.get("label") ?? "record");
  await run({
    actorId: user.id,
    action: "dns.delete",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}?tab=dns`,
    success: `Deleted ${label}.`,
    fn: () => api.deleteDnsRecord(packageId, ref),
  });
}

/* ------------------------------ Email ------------------------------ */

export async function createMailboxAction(formData: FormData): Promise<void> {
  const user = await requireStaff();
  const packageId = String(formData.get("packageId") ?? "");
  // 20i email routes are keyed by domain name.
  const mailDomain = String(formData.get("domain") || String(formData.get("address") ?? "").split("@")[1] || "").toLowerCase();
  const domain = String(formData.get("domain") ?? "");
  const local = String(formData.get("local") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const path = `${BASE}/packages/${packageId}?tab=email`;

  if (!/^[a-z0-9._-]{1,64}$/.test(local)) back(path, false, "Use letters, numbers, dots, dashes or underscores for the mailbox name.");
  if (password.length < 10) back(path, false, "Use a password of at least 10 characters.");

  await run({
    actorId: user.id,
    action: "email.createMailbox",
    target: `package:${packageId}`,
    path,
    success: `Mailbox ${local}@${domain} created.`,
    fn: () => api.createMailbox(packageId, mailDomain, local, password),
  });
}

export async function deleteMailboxAction(formData: FormData): Promise<void> {
  const user = await requireStaff(true);
  const packageId = String(formData.get("packageId") ?? "");
  // 20i email routes are keyed by domain name.
  const mailDomain = String(formData.get("domain") || String(formData.get("address") ?? "").split("@")[1] || "").toLowerCase();
  const mailboxId = String(formData.get("mailboxId") ?? "");
  const address = String(formData.get("address") ?? "mailbox");
  await run({
    actorId: user.id,
    action: "email.deleteMailbox",
    target: `package:${packageId}`,
    path: `${BASE}/packages/${packageId}?tab=email`,
    success: `Deleted ${address}.`,
    fn: () => api.deleteMailbox(packageId, mailDomain, mailboxId),
  });
}

/* ------------------------------ Plan mapping ------------------------------ */

export async function savePlanMapAction(formData: FormData): Promise<void> {
  const user = await requireStaff(true);
  const { CATALOGUE, PLAN_MAP_KEY } = await import("@/lib/twentyi/plan-map");
  const map: Record<string, number> = {};
  for (const group of CATALOGUE) {
    for (const plan of group.plans) {
      const v = Number(formData.get(`plan:${plan.id}`));
      if (v > 0) map[plan.id] = v;
    }
  }
  await run({
    actorId: user.id,
    action: "plans.map",
    target: null,
    path: `${BASE}/plans`,
    success: `Saved plan mapping (${Object.keys(map).length} plan${Object.keys(map).length === 1 ? "" : "s"} mapped).`,
    fn: () => db.cmsContent.upsert({ where: { key: PLAN_MAP_KEY }, update: { value: map }, create: { key: PLAN_MAP_KEY, value: map } }),
  });
}

/* ------------------------------ Domain registration ------------------------------ */

export async function registerDomainAction(formData: FormData): Promise<void> {
  const user = await requireStaff(true);
  const serviceId = String(formData.get("serviceId") ?? "");
  const domain = String(formData.get("domain") ?? "").trim().toLowerCase();
  const years = Math.min(10, Math.max(1, Number(formData.get("years") ?? 1)));
  const formPath = `${BASE}/domains/register?service=${serviceId}`;
  const str = (k: string) => String(formData.get(k) ?? "").trim();

  const contact = {
    name: str("name"),
    organisation: str("organisation") || undefined,
    address: str("address"),
    city: str("city"),
    sp: str("sp"),
    pc: str("pc") || "00000",
    cc: str("cc").toUpperCase(),
    telephone: str("telephone"),
    email: str("email"),
  };
  if (!DOMAIN_RE.test(domain)) back(formPath, false, "That domain name isn't valid.");
  if (!contact.name || !contact.address || !contact.city || !contact.email) back(formPath, false, "Fill in the registrant's name, address, city and email.");
  if (!/^[A-Z]{2}$/.test(contact.cc)) back(formPath, false, "Use a two-letter country code, e.g. SO.");
  if (!/^\+\d{1,3}\.\d{4,14}$/.test(contact.telephone)) back(formPath, false, "Phone must look like +252.617561444");

  const nameservers = str("nameservers")
    .split(/[\s,]+/)
    .map((n) => n.toLowerCase())
    .filter(Boolean);

  let failed: string | null = null;
  try {
    await api.registerDomain({ name: domain, years, contact, privacy: formData.get("privacy") === "on", nameservers });
  } catch (e) {
    failed = e instanceof Error ? e.message : "Unknown error";
  }
  await log(user.id, "domain.register", `domain:${domain}`, !failed, failed ?? `Registered ${domain} for ${years} year${years === 1 ? "" : "s"}.`);
  if (failed) back(formPath, false, failed);

  if (serviceId) {
    const svc = await db.customerService.findUnique({ where: { id: serviceId }, select: { accountId: true } });
    if (svc) {
      await db.notification.create({
        data: { accountId: svc.accountId, title: `${domain} is registered`, body: "Your domain is now registered in your name." },
      });
    }
  }
  revalidatePath(BASE, "layout");
  back(`${BASE}/domains`, true, `${domain} registered at 20i.`);
}
