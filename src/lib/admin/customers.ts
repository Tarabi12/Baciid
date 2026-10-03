"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin } from "@/lib/auth/roles";
import { hashPassword } from "@/lib/auth/password";
import { sendMail, accountCreatedEmail } from "@/lib/email";

export type CreateCustomerState =
  | { error: string }
  | { ok: true; email: string; password: string }
  | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Generate a readable temporary password (no ambiguous characters). */
function tempPassword(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(10);
  let out = "";
  for (let i = 0; i < 10; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

export async function createCustomerAction(_prev: CreateCustomerState, formData: FormData): Promise<CreateCustomerState> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return { error: "Not allowed." };

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const company = String(formData.get("company") ?? "").trim();

  if (!name) return { error: "Name is required." };
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return { error: "An account with this email already exists." };

  const password = tempPassword();
  const passwordHash = await hashPassword(password);

  await db.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "CUSTOMER",
      account: { create: company ? { company: { create: { name: company } } } : {} },
    },
  });

  // Best-effort welcome email (no-op unless an email provider is configured).
  await sendMail(accountCreatedEmail({ to: email, name, password }));

  revalidatePath("/admin/customers");
  return { ok: true, email, password };
}
