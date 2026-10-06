"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { canAccessAdmin } from "@/lib/auth/roles";
import { MAIN_URL, adminHref, portalHref, safeReturnUrl } from "@/lib/hosts";

export type AuthState = { error?: string } | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Where a user lands after signing in, based on their role. */
async function destinationFor(email: string): Promise<string> {
  const user = await db.user.findUnique({
    where: { email },
    select: { role: true },
  });
  return canAccessAdmin(user?.role) ? adminHref("/") : portalHref("/");
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");

  if (!EMAIL_RE.test(email) || password.length < 1) {
    return { error: "Enter a valid email and password." };
  }

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }

  // Return to where the customer was (e.g. checkout), but only on our own sites.
  redirect(safeReturnUrl(String(formData.get("callbackUrl") ?? "")) ?? (await destinationFor(email)));
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const company = String(formData.get("company") ?? "").trim();

  if (!name) return { error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return { error: "An account with this email already exists." };

  const passwordHash = await hashPassword(password);

  await db.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "CUSTOMER",
      account: {
        create: company
          ? { company: { create: { name: company } } }
          : {},
      },
    },
  });

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      // Account was created; send them to sign in manually.
      redirect("/login");
    }
    throw error;
  }

  redirect(portalHref("/"));
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: `${MAIN_URL.origin}/` });
}
