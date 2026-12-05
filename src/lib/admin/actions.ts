"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin, isSuperAdmin } from "@/lib/auth/roles";
import { sendMail, paymentConfirmedEmail, ticketReplyEmail } from "@/lib/email";
import { autoProvisionOrder } from "@/lib/twentyi/provision";

function addRenewal(from: Date, cycle: "MONTHLY" | "YEARLY"): Date {
  const d = new Date(from);
  if (cycle === "MONTHLY") d.setMonth(d.getMonth() + 1);
  else d.setFullYear(d.getFullYear() + 1);
  return d;
}

/**
 * Record a manual (offline) payment for an order: mark its invoice paid,
 * activate the order, log a Payment, and provision a CustomerService per item.
 * Idempotent — does nothing if the invoice is already paid.
 */
export async function markOrderPaidAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return;

  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) return;

  const order = await db.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      number: true,
      accountId: true,
      currency: true,
      total: true,
      invoice: { select: { id: true, status: true } },
      items: { select: { id: true, type: true, description: true, billingCycle: true, reference: true } },
      account: { select: { user: { select: { email: true } } } },
    },
  });
  if (!order || !order.invoice || order.invoice.status === "PAID") return;

  const now = new Date();

  await db.$transaction(async (tx) => {
    await tx.invoice.update({
      where: { id: order.invoice!.id },
      data: { status: "PAID", paidAt: now },
    });
    await tx.order.update({ where: { id: order.id }, data: { status: "ACTIVE" } });
    // Approve the pending payment recorded at checkout (or create one if missing).
    const approved = await tx.payment.updateMany({
      where: { orderId: order.id, status: "PENDING" },
      data: { status: "SUCCEEDED", invoiceId: order.invoice!.id },
    });
    if (approved.count === 0) {
      await tx.payment.create({
        data: {
          accountId: order.accountId,
          orderId: order.id,
          invoiceId: order.invoice!.id,
          amount: order.total,
          currency: order.currency,
          status: "SUCCEEDED",
          provider: "offline",
        },
      });
    }
    for (const item of order.items) {
      // Renewal orders extend the existing service rather than creating one.
      if (item.reference?.startsWith("renew:")) {
        const serviceId = item.reference.slice("renew:".length);
        const existing = await tx.customerService.findFirst({
          where: { id: serviceId, accountId: order.accountId },
          select: { renewsAt: true },
        });
        if (existing) {
          const base = existing.renewsAt && existing.renewsAt > now ? existing.renewsAt : now;
          await tx.customerService.update({
            where: { id: serviceId },
            data: { status: "ACTIVE", renewsAt: addRenewal(base, item.billingCycle), cancelAtPeriodEnd: false },
          });
        }
        continue;
      }
      await tx.customerService.create({
        data: {
          accountId: order.accountId,
          orderItemId: item.id,
          type: item.type,
          label: item.description,
          status: "ACTIVE",
          billingCycle: item.billingCycle,
          startsAt: now,
          renewsAt: addRenewal(now, item.billingCycle),
        },
      });
    }
    await tx.notification.create({
      data: {
        accountId: order.accountId,
        title: `Payment confirmed for order #${order.number}`,
        body: "Your service is now active.",
      },
    });
  });

  // Create hosting on 20i straight away where possible; the rest waits in
  // Infrastructure → Provisioning. Never let a provider error undo the payment.
  try {
    await autoProvisionOrder(order.id, session.user.id);
  } catch (e) {
    console.error("[provision] auto-provision failed:", (e as Error).message);
  }

  const email = order.account.user.email;
  if (email) await sendMail(paymentConfirmedEmail({ to: email, orderNumber: order.number }));

  revalidatePath(`/admin/orders/${order.id}`);
  revalidatePath("/admin/infrastructure", "layout");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/invoices");
}

const INQUIRY_STATUSES = ["NEW", "IN_PROGRESS", "CLOSED"] as const;
const TICKET_STATUSES = ["OPEN", "PENDING", "RESOLVED", "CLOSED"] as const;
const USER_ROLES = ["CUSTOMER", "STAFF", "ADMIN", "SUPERADMIN"] as const;

/** Change a user's role. SUPERADMIN only; cannot change your own role. */
export async function setUserRoleAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user.role)) return;

  const userId = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!userId || userId === session.user.id) return; // never change your own role here
  if (!(USER_ROLES as readonly string[]).includes(role)) return;

  await db.user.update({
    where: { id: userId },
    data: { role: role as (typeof USER_ROLES)[number] },
  });
  revalidatePath("/admin/users");
}

export async function replyTicketAdminAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return;

  const ticketId = String(formData.get("ticketId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!ticketId || !body) return;

  const ticket = await db.supportTicket.findUnique({
    where: { id: ticketId },
    select: {
      id: true, number: true, subject: true, accountId: true,
      account: { select: { user: { select: { email: true } } } },
    },
  });
  if (!ticket) return;

  await db.$transaction([
    db.ticketMessage.create({ data: { ticketId, authorId: session.user.id, body } }),
    db.supportTicket.update({ where: { id: ticketId }, data: { status: "PENDING" } }),
    db.notification.create({
      data: {
        accountId: ticket.accountId,
        title: `Support replied to ticket #${ticket.number}`,
        body: ticket.subject,
      },
    }),
  ]);

  const email = ticket.account.user.email;
  if (email) await sendMail(ticketReplyEmail({ to: email, ticketNumber: ticket.number, subject: ticket.subject }));

  revalidatePath(`/admin/support/tickets/${ticketId}`);
  revalidatePath("/admin/support");
}

export async function setTicketStatusAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return;

  const ticketId = String(formData.get("ticketId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!ticketId || !(TICKET_STATUSES as readonly string[]).includes(status)) return;

  await db.supportTicket.update({
    where: { id: ticketId },
    data: { status: status as (typeof TICKET_STATUSES)[number] },
  });
  revalidatePath(`/admin/support/tickets/${ticketId}`);
  revalidatePath("/admin/support");
}

export async function setInquiryStatus(id: string, status: string): Promise<void> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return;
  if (!(INQUIRY_STATUSES as readonly string[]).includes(status)) return;

  await db.contactInquiry.update({
    where: { id },
    data: { status: status as (typeof INQUIRY_STATUSES)[number] },
  });
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}
