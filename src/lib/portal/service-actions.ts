"use server";

import { portalHref } from "@/lib/hosts";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { paymentMethods } from "@/lib/content/payments";
import { getOwnedService, servicePrice, serviceTitle, serviceHref, domainName } from "@/lib/portal/data";
import type { Preferences } from "@/lib/portal/preferences";

export type ActionState = { error?: string; success?: string } | undefined;

function genNumber(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;
}

async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}

/* ------------------------------ Renewals ------------------------------ */

/**
 * Create a renewal order + invoice for a service. Approval in the admin area
 * extends the existing service instead of provisioning a new one.
 */
export async function renewServiceAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get("serviceId") ?? "");
  const service = await getOwnedService(user.id, id);
  if (!service) redirect(portalHref("/services"));

  const account = await db.customerAccount.findUnique({ where: { userId: user.id }, select: { id: true } });
  if (!account) redirect(portalHref("/"));

  // Reuse an unpaid renewal for the same service instead of duplicating it.
  const pending = await db.orderItem.findFirst({
    where: { reference: `renew:${service.id}`, order: { accountId: account.id, status: "PENDING" } },
    select: { order: { select: { invoice: { select: { id: true } } } } },
  });
  if (pending?.order.invoice) redirect(portalHref(`/invoices/${pending.order.invoice.id}`));

  const price = servicePrice(service);
  const title = serviceTitle(service);

  const order = await db.order.create({
    data: {
      number: genNumber("ORD"),
      accountId: account.id,
      status: "PENDING",
      currency: price.currency,
      subtotal: price.minor,
      tax: 0,
      total: price.minor,
      items: {
        create: {
          type: service.type,
          description: `Renewal — ${title.name}`,
          reference: `renew:${service.id}`,
          billingCycle: service.billingCycle,
          quantity: 1,
          unitPrice: price.minor,
          total: price.minor,
        },
      },
      invoice: {
        create: {
          number: genNumber("INV"),
          accountId: account.id,
          status: "ISSUED",
          currency: price.currency,
          amount: price.minor,
          issuedAt: new Date(),
          dueAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
        },
      },
    },
    select: { invoice: { select: { id: true, number: true } } },
  });

  await db.notification.create({
    data: {
      accountId: account.id,
      title: `Renewal invoice ${order.invoice!.number} is ready`,
      body: `Pay it to extend ${title.name}.`,
    },
  });

  redirect(portalHref(`/invoices/${order.invoice!.id}`));
}

export async function toggleAutoRenewAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const service = await getOwnedService(user.id, String(formData.get("serviceId") ?? ""));
  if (!service) return;
  await db.customerService.update({ where: { id: service.id }, data: { autoRenew: !service.autoRenew } });
  revalidatePath(serviceHref(service), "layout");
}

export async function toggleCancelAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const service = await getOwnedService(user.id, String(formData.get("serviceId") ?? ""));
  if (!service) return;
  await db.customerService.update({
    where: { id: service.id },
    data: { cancelAtPeriodEnd: !service.cancelAtPeriodEnd },
  });
  revalidatePath(serviceHref(service), "layout");
}

/* --------------------------- Change requests -------------------------- */

async function openTicket(userId: string, subject: string, body: string): Promise<string> {
  const account = await db.customerAccount.findUnique({ where: { userId }, select: { id: true } });
  if (!account) redirect(portalHref("/"));
  const ticket = await db.supportTicket.create({
    data: {
      number: `TKT-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`,
      accountId: account.id,
      subject,
      priority: "NORMAL",
      status: "OPEN",
      messages: { create: { authorId: userId, body } },
    },
    select: { id: true },
  });
  return ticket.id;
}

const HOST_RE = /^(?=.{3,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/i;

export async function requestNameserverChangeAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const service = await getOwnedService(user.id, String(formData.get("serviceId") ?? ""), "DOMAIN");
  if (!service) return { error: "Domain not found." };

  const servers = ["ns1", "ns2", "ns3", "ns4"]
    .map((k) => String(formData.get(k) ?? "").trim().toLowerCase())
    .filter(Boolean);
  if (servers.length < 2) return { error: "Enter at least two nameservers." };
  const bad = servers.find((s) => !HOST_RE.test(s));
  if (bad) return { error: `"${bad}" is not a valid hostname.` };

  const domain = domainName(service);
  const ticketId = await openTicket(
    user.id,
    `Nameserver change: ${domain}`,
    `Please update the nameservers for ${domain} to:\n\n${servers.map((s, i) => `NS${i + 1}: ${s}`).join("\n")}`,
  );
  redirect(portalHref(`/support/${ticketId}`));
}

export async function requestPlanChangeAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const service = await getOwnedService(user.id, String(formData.get("serviceId") ?? ""), "HOSTING");
  if (!service) redirect(portalHref("/hosting"));
  const target = String(formData.get("plan") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const title = serviceTitle(service);
  const ticketId = await openTicket(
    user.id,
    `Plan change: ${title.name}`,
    `I'd like to change my hosting plan (${title.detail}) to: ${target || "please advise"}.${note ? `\n\nNotes: ${note}` : ""}`,
  );
  redirect(portalHref(`/support/${ticketId}`));
}

/* ------------------------------ Payments ------------------------------ */

export async function submitPaymentReferenceAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const invoiceId = String(formData.get("invoiceId") ?? "");
  const method = String(formData.get("method") ?? "");
  const reference = String(formData.get("reference") ?? "").trim();

  if (!paymentMethods.some((m) => m.id === method)) return { error: "Choose the method you paid with." };
  if (reference.length < 3) return { error: "Enter the transaction reference from your payment." };

  const invoice = await db.invoice.findFirst({
    where: { id: invoiceId, account: { userId: user.id } },
    select: { id: true, status: true, orderId: true, accountId: true, amount: true, currency: true },
  });
  if (!invoice) return { error: "Invoice not found." };
  if (invoice.status === "PAID") return { error: "This invoice is already paid." };

  const updated = invoice.orderId
    ? await db.payment.updateMany({
        where: { orderId: invoice.orderId, status: "PENDING" },
        data: { provider: method, providerRef: reference, invoiceId: invoice.id },
      })
    : { count: 0 };

  if (updated.count === 0) {
    await db.payment.create({
      data: {
        accountId: invoice.accountId,
        orderId: invoice.orderId,
        invoiceId: invoice.id,
        amount: invoice.amount,
        currency: invoice.currency,
        status: "PENDING",
        provider: method,
        providerRef: reference,
      },
    });
  }

  revalidatePath(`/portal/invoices/${invoice.id}`);
  return { success: "Thanks — we've received your reference and will confirm the payment shortly." };
}

/* ---------------------------- Preferences ----------------------------- */

export async function savePreferencesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const prefs: Preferences = {
    invoiceReminders: formData.get("invoiceReminders") === "on",
    renewalReminders: formData.get("renewalReminders") === "on",
    ticketUpdates: formData.get("ticketUpdates") === "on",
    productNews: formData.get("productNews") === "on",
  };
  await db.user.update({ where: { id: user.id }, data: { preferences: prefs } });
  revalidatePath("/portal/account/preferences");
  return { success: "Preferences saved." };
}
