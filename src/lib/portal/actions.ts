"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

export type FormState = { error?: string; success?: string } | undefined;

export async function updatePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();
  if (!session?.user) return { error: "You are not signed in." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (next.length < 8) return { error: "New password must be at least 8 characters." };
  if (next !== confirm) return { error: "New passwords do not match." };

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { passwordHash: true },
  });
  if (!user?.passwordHash) return { error: "This account has no password set." };

  const ok = await verifyPassword(current, user.passwordHash);
  if (!ok) return { error: "Your current password is incorrect." };

  try {
    await db.user.update({
      where: { id: session.user.id },
      data: { passwordHash: await hashPassword(next) },
    });
  } catch {
    return { error: "Could not update your password. Please try again." };
  }

  return { success: "Password changed." };
}

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();
  if (!session?.user) return { error: "You are not signed in." };

  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!name) return { error: "Name is required." };

  try {
    await db.user.update({
      where: { id: session.user.id },
      data: { name, phone: phone || null },
    });
  } catch {
    return { error: "Could not save your profile. Please try again." };
  }

  revalidatePath("/portal", "layout");
  return { success: "Profile saved." };
}

export async function updateCompanyAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();
  if (!session?.user) return { error: "You are not signed in." };

  const name = String(formData.get("company") ?? "").trim();
  const industry = String(formData.get("industry") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim() || "Somalia";
  const website = String(formData.get("website") ?? "").trim();
  if (!name) return { error: "Company name is required." };

  try {
    const account = await db.customerAccount.findUnique({
      where: { userId: session.user.id },
      select: { id: true, companyId: true },
    });
    if (!account) return { error: "Account not found." };

    const data = { name, industry: industry || null, country, website: website || null };
    if (account.companyId) {
      await db.company.update({ where: { id: account.companyId }, data });
    } else {
      const company = await db.company.create({ data });
      await db.customerAccount.update({ where: { id: account.id }, data: { companyId: company.id } });
    }
  } catch {
    return { error: "Could not save company details. Please try again." };
  }

  revalidatePath("/portal", "layout");
  return { success: "Company details saved." };
}
