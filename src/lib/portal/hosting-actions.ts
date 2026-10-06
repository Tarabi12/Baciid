"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import * as api from "@/lib/twentyi/api";
import * as ftp from "@/lib/twentyi/ftp";
import { portalHref } from "@/lib/hosts";
import { getOwnedService, planFor } from "@/lib/portal/data";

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
  // 20i email routes are keyed by domain name.
  const mailDomain = String(formData.get("domain") || String(formData.get("address") ?? "").split("@")[1] || "").toLowerCase();
  const domain = String(formData.get("domain") ?? "");
  const local = String(formData.get("local") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!/^[a-z0-9._-]{1,64}$/.test(local)) {
    redirect(`${o.base}&flash=${encodeURIComponent("Use letters, numbers, dots, dashes or underscores for the address.")}&ok=0`);
  }
  if (password.length < 10 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    redirect(`${o.base}&flash=${encodeURIComponent("Use a password of at least 10 characters with letters and numbers.")}&ok=0`);
  }
  await finish(o, "email.createMailbox", () => api.createMailbox(o.packageId, mailDomain, local, password), `${local}@${domain} is ready to use.`);
}

export async function customerDeleteMailboxAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "email");
  // 20i email routes are keyed by domain name.
  const mailDomain = String(formData.get("domain") || String(formData.get("address") ?? "").split("@")[1] || "").toLowerCase();
  const mailboxId = String(formData.get("mailboxId") ?? "");
  const address = String(formData.get("address") ?? "the mailbox");
  if (String(formData.get("confirm") ?? "") !== "yes") {
    redirect(`${o.base}&flash=${encodeURIComponent(`Tick the box to confirm deleting ${address}.`)}&ok=0`);
  }
  await finish(o, "email.deleteMailbox", () => api.deleteMailbox(o.packageId, mailDomain, mailboxId), `${address} was deleted.`);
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

/** Open webmail already signed in to one of the customer's mailboxes. */
export async function customerOpenWebmailAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "email");
  const address = String(formData.get("address") ?? "");
  const mailboxId = String(formData.get("mailboxId") ?? "");
  const mailDomain = address.split("@")[1]?.toLowerCase() ?? "";
  let url: string | null = null;
  try {
    url = await api.webmailLoginUrl(o.packageId, mailDomain, mailboxId);
  } catch {
    url = null;
  }
  redirect(url ?? `${o.base}&flash=${encodeURIComponent("We couldn't open webmail right now. Please try again.")}&ok=0`);
}

/* -------------------------------- Websites -------------------------------- */

const SITE_DOMAIN_RE = /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;

/** Add another website (domain) to the hosting, up to the plan's website limit. */
export async function customerAddWebsiteAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "websites");
  const domain = String(formData.get("domain") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
  if (!SITE_DOMAIN_RE.test(domain)) redirect(`${o.base}&flash=${encodeURIComponent("Enter a domain like yourbusiness.so")}&ok=0`);

  // The plan decides how many websites fit; checked here, never only in the browser.
  const service = await getOwnedService(o.userId, o.serviceId, "HOSTING");
  const limit = service ? planFor(service)?.websites ?? 1 : 1;
  const names = await api.getNames(o.packageId).catch(() => null);
  if (!names) redirect(`${o.base}&flash=${encodeURIComponent("We couldn't check your websites right now. Please try again.")}&ok=0`);
  if (names.length >= limit) {
    redirect(`${o.base}&flash=${encodeURIComponent(`Your plan includes ${limit} website${limit === 1 ? "" : "s"}. Upgrade your plan to add more.`)}&ok=0`);
  }
  await finish(o, "web.addDomain", () => api.addSiteDomain(o.packageId, domain), `${domain} was added. Point its nameservers to us to put it online.`);
}

export async function customerRemoveWebsiteAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "websites");
  const domain = String(formData.get("domain") ?? "").toLowerCase();
  const service = await getOwnedService(o.userId, o.serviceId, "HOSTING");
  const primary = service?.hostingProduct?.primaryDomain?.toLowerCase();
  if (!domain || domain === primary) redirect(`${o.base}&flash=${encodeURIComponent("The main domain of your hosting can't be removed.")}&ok=0`);
  if (String(formData.get("confirm") ?? "") !== "yes") redirect(`${o.base}&flash=${encodeURIComponent(`Tick the box to confirm removing ${domain}.`)}&ok=0`);
  await finish(o, "web.removeDomain", () => api.removeSiteDomain(o.packageId, domain), `${domain} was removed from this hosting.`);
}

export async function customerInstallWordpressAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "websites");
  const service = await getOwnedService(o.userId, o.serviceId, "HOSTING");
  const plan = service ? planFor(service) : null;
  const domain = service?.hostingProduct?.primaryDomain?.toLowerCase();
  if (!domain || plan?.pool === "vps") redirect(`${o.base}&flash=${encodeURIComponent("WordPress one-click install isn't available on this hosting.")}&ok=0`);
  if (String(formData.get("confirm") ?? "") !== "yes") {
    redirect(`${o.base}&flash=${encodeURIComponent("Tick the box to confirm installing WordPress.")}&ok=0`);
  }
  await finish(
    o,
    "web.installWordpress",
    async () => {
      if (await api.hasWordpress(o.packageId)) throw new Error("WordPress is already installed on this hosting.");
      await api.installWordpress(o.packageId, domain);
    },
    "WordPress is installed. Click “Finish WordPress setup” to choose your site name and admin login.",
  );
}

/* ------------------------------ File manager ------------------------------ */

const MAX_UPLOAD = 20 * 1024 * 1024;

function filesBase(o: Owned, dir: string) {
  return portalHref(`/hosting/${o.serviceId}?tab=files&path=${encodeURIComponent(dir)}`);
}

async function filesFinish(o: Owned, dir: string, action: string, fn: () => Promise<unknown>, success: string): Promise<never> {
  let error: string | null = null;
  try {
    await fn();
  } catch (e) {
    error = e instanceof ftp.FtpLockedError ? "File access is still starting up. Please try again in a minute." : e instanceof Error ? e.message : "Something went wrong";
  }
  await db.providerEvent
    .create({ data: { action: `customer.${action}`, target: `package:${o.packageId}`, ok: !error, message: (error ?? success).slice(0, 500), actorId: o.userId } })
    .catch(() => undefined);
  redirect(`${filesBase(o, dir)}&flash=${encodeURIComponent(error ?? success)}&ok=${error ? 0 : 1}`);
}

export async function customerUploadFilesAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "files");
  const dir = ftp.safePath(String(formData.get("dir") ?? "/"));
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) redirect(`${filesBase(o, dir)}&flash=${encodeURIComponent("Choose at least one file.")}&ok=0`);
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > MAX_UPLOAD) redirect(`${filesBase(o, dir)}&flash=${encodeURIComponent("Uploads are limited to 20 MB at a time.")}&ok=0`);

  await filesFinish(
    o,
    dir,
    "files.upload",
    async () => {
      for (const f of files) await ftp.uploadFile(o.packageId, dir, f.name, Buffer.from(await f.arrayBuffer()));
    },
    `Uploaded ${files.length} file${files.length === 1 ? "" : "s"}.`,
  );
}

export async function customerMakeFolderAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "files");
  const dir = ftp.safePath(String(formData.get("dir") ?? "/"));
  const name = String(formData.get("name") ?? "").trim();
  if (!/^[A-Za-z0-9._ -]{1,100}$/.test(name) || name === "." || name === "..") {
    redirect(`${filesBase(o, dir)}&flash=${encodeURIComponent("Use letters, numbers, spaces, dots, dashes or underscores for the folder name.")}&ok=0`);
  }
  await filesFinish(o, dir, "files.mkdir", () => ftp.makeDir(o.packageId, dir, name), `Folder ${name} created.`);
}

export async function customerDeletePathAction(formData: FormData): Promise<void> {
  const o = await owned(formData, "files");
  const dir = ftp.safePath(String(formData.get("dir") ?? "/"));
  const target = ftp.safePath(String(formData.get("target") ?? ""));
  const isDir = formData.get("isDir") === "1";
  if (String(formData.get("confirm") ?? "") !== "yes") {
    redirect(`${filesBase(o, dir)}&flash=${encodeURIComponent(`Tick the box to confirm deleting ${target}.`)}&ok=0`);
  }
  await filesFinish(o, dir, "files.delete", () => ftp.removePath(o.packageId, target, isDir), `Deleted ${target}.`);
}
