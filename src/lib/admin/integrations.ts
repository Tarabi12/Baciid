"use server";

import { auth } from "@/auth";
import { canAccessAdmin } from "@/lib/auth/roles";
import { sendMail, testEmail, type SendResult } from "@/lib/email";

export type TestEmailState = { result?: SendResult; to?: string; error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendTestEmailAction(_prev: TestEmailState, formData: FormData): Promise<TestEmailState> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return { error: "Not allowed." };

  const to = String(formData.get("to") ?? "").trim() || session.user.email || "";
  if (!EMAIL_RE.test(to)) return { error: "Enter a valid email address." };

  const result = await sendMail(testEmail(to));
  return { result, to };
}
