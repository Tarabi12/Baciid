"use server";

import { portalHref } from "@/lib/hosts";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export type TicketFormState = { error?: string } | undefined;

const PRIORITIES = ["LOW", "NORMAL", "HIGH", "URGENT"];

function genTicketNumber() {
  return `TKT-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
}

export async function createTicketAction(_prev: TicketFormState, formData: FormData): Promise<TicketFormState> {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/portal/support");

  const subject = String(formData.get("subject") ?? "").trim();
  const priorityRaw = String(formData.get("priority") ?? "NORMAL").toUpperCase();
  const related = String(formData.get("service") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim() + (related ? `\n\nRelated service: ${related}` : "");
  const priority = (PRIORITIES.includes(priorityRaw) ? priorityRaw : "NORMAL") as "LOW" | "NORMAL" | "HIGH" | "URGENT";

  if (!subject) return { error: "Please enter a subject." };
  if (message.length < 5) return { error: "Please describe your issue." };

  const account = await db.customerAccount.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!account) redirect(portalHref("/"));

  const ticket = await db.supportTicket.create({
    data: {
      number: genTicketNumber(),
      accountId: account.id,
      subject,
      priority,
      status: "OPEN",
      messages: { create: { authorId: session.user.id, body: message } },
    },
    select: { id: true },
  });

  redirect(portalHref(`/support/${ticket.id}`));
}

export async function replyTicketAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const ticketId = String(formData.get("ticketId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!ticketId || !body) return;

  const ticket = await db.supportTicket.findFirst({
    where: { id: ticketId, account: { userId: session.user.id } },
    select: { id: true },
  });
  if (!ticket) return;

  await db.ticketMessage.create({ data: { ticketId, authorId: session.user.id, body } });
  await db.supportTicket.update({ where: { id: ticketId }, data: { status: "OPEN" } });
  revalidatePath(`/portal/support/${ticketId}`);
}
