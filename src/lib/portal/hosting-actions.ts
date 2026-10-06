"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import * as api from "@/lib/twentyi/api";
import { portalHref } from "@/lib/hosts";

/**
 * Self-service hosting actions for customers (client area). Every action
 * resolves the 20i package from the customer's OWN hosting service, so a
 * customer can never act on someone else's package. Results come back as
 * ?flash=…&ok=1|0 and every change is recorded in ProviderEvent.
 */

type Owned = { userId: string; serviceId: string; packageId: string; base: string };

async function owned(formData: FormData, tab: string): Promise<Owned> {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const serviceId = String(formData.get("serviceId") ?? "");
  const service = await db.customerService.findFirst({
    where: { id: serviceId, type: "HOSTING", status: "ACTIVE", account: { userId: session.user.id } },
    select: { id: true, hostingProduct: { select: { providerReference: true } } },
  });
  const packageId = service?.hostingProduct?.providerReference;
  const base = portalHref(`/hosting/${serviceId}?tab=${tab}`);
  if (!service || !packageId) redirect(`${base}&flash=${encodeURIComponent("This hosting isn't ready to manage yet.")}&ok=0`);
  return { userId: session.user.id, serviceId: service.id, packageId, base };
}

async function finish(o: Owned, action: string, fn: () => Promise<unknown>, success: string): Promise<never> {
  let error: string | null = null;
  try {
    await fn();
  } catch (e) {
    error = e instanceof Error ? e.message.replace(/^20i (GET|POST) [^:]+: /, "") : "Something went wrong";
  }
  try {
    await db.providerEvent.create({
      data: { action: `customer.${action}`, target: `package:${o.packageId}`, ok: !error, message: (error ?? success).slice(0, 500), actorId: o.userId },
    });
  } catch {
    // ignore logging failures
  }
  revalidatePath(`/portal/hosting/${o.serviceId}`);
  redirect(`${o.base}&flash=${encodeURIComponent(error ? `We couldn't do that: ${error}` : success)}&ok=${error ? 0 : 1}`);
}

/* --------------------------------- Email --------------------------------- */

export async function customerCreateMailboxAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "email");
  const emailDomainId = String(formData.get("emailDomainId") ?? "");
  const domain = String(formData.get("domain") ?? "");
  const local = String(formData.get("local") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!/^[a-z0-9._-]{1,64}$/.test(local)) {
    redirect(`${o.base}&flash=${encodeURIComponent("Use letters, numbers, dots, dashes or underscores for the address.")}&ok=0`);
  }
  if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    redirect(`${o.base}&flash=${encodeURIComponent("Use a password of at least 10 characters with letters and numbers.")}&ok=0`);
  }
  await finish(o, "email.createMailbox", () => api.createMailbox(o.packageId, emailDomainId, local, password), `${local}@${domain} is ready to use.`);
}

export async function customerDeleteMailboxAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "email");
  const emailDomainId = String(formData.get("emailDomainId") ?? "");
  const mailboxId = String(formData.get("mailboxId") ?? "");
  const address = String(formData.get("address") ?? "the mailbox");
  if (String(formData.get("confirm") ?? "") !== "yes") {
    redirect(`${o.base}&flash=${encodeURIComponent(`Tick the box to confirm deleting ${address}.`)}&ok=0`);
  }
  await finish(o, "email.deleteMailbox", () => api.deleteMailbox(o.packageId, emailDomainId, mailboxId), `${address} was deleted.`);
}

/* ---------------------------------- DNS ---------------------------------- */

const DNS_FIELD: Record<string, string> = { A: "ip", AAAA: "ipv6", CNAME: "target", MX: "target", TXT: "txt" };

export async function customerAddDnsAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "dns");
  const type = String(formData.get("type") ?? "").toUpperCase();
  const zone = String(formData.get("zone") ?? "");
  const name = String(formData.get("host") ?? "").trim().toLowerCase().replace(/\.$/, "");
  const value = String(formData.get("value") ?? "").trim();
  const pri = Number(formData.get("pri") ?? 10);

  if (!DNS_FIELD[type] || !zone) redirect(`${o.base}&flash=${encodeURIComponent("Choose a record type.")}&ok=0`);
  if (!value) redirect(`${o.base}&flash=${encodeURIComponent("Enter a value for the record.")}&ok=0`);
  if (name && !/^[a-z0-9*_.-]+$/.test(name)) redirect(`${o.base}&flash=${encodeURIComponent("The name can only use letters, numbers, dots and dashes.")}&ok=0`);

  // "" or "@" means the domain itself; anything else becomes a subdomain of the zone.
  const host = !name || name === "@" ? zone : name.endsWith(`.${zone}`) || name === zone ? name : `${name}.${zone}`;
  const record: Record<string, string | number> = { host, [DNS_FIELD[type]]: value };
  if (type === "MX") record.pri = Number.isFinite(pri) ? pri : 10;

  await finish(o, "dns.add", () => api.addDnsRecord(o.packageId, type, record), `${type} record added for ${host}. Changes can take up to an hour to appear worldwide.`);
}

export async function customerDeleteDnsAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "dns");
  const ref = String(formData.get("ref") ?? "");
  const label = String(formData.get("label") ?? "the record");
  await finish(o, "dns.delete", () => api.deleteDnsRecord(o.packageId, ref), `Deleted ${label}.`);
}

/* -------------------------------- Settings -------------------------------- */

export async function customerSetPhpAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "settings");
  const version = String(formData.get("version") ?? "");
  if (!(api.PHP_VERSIONS as readonly string[]).includes(version)) redirect(`${o.base}&flash=${encodeURIComponent("Choose a PHP version.")}&ok=0`);
  await finish(o, "web.phpVersion", () => api.setPhpVersion(o.packageId, version), `PHP updated to ${version.replace("php", "").replace(/^(\d)(\d)$/, "$1.$2")}.`);
}

export async function customerSetHttpsAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "settings");
  const value = formData.get("value") === "1";
  await finish(o, "web.forceSSL", () => api.setForceSsl(o.packageId, value), value ? "Visitors are now always sent to the secure https:// address." : "HTTPS is no longer enforced.");
}
