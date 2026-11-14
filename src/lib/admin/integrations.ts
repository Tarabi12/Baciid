"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { CMS_TAG } from "@/lib/cms";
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

export type AnalyticsState = { ok?: boolean; error?: string } | undefined;

/** Save the PostHog project key and region (blank key turns analytics off). */
export async function savePosthogAction(_prev: AnalyticsState, formData: FormData): Promise<AnalyticsState> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return { error: "Not allowed." };

  const key = String(formData.get("key") ?? "").trim();
  const region = String(formData.get("region") ?? "us") === "eu" ? "eu" : "us";
  if (key && !/^phc_[A-Za-z0-9]{20,80}$/.test(key)) {
    return { error: "That isn't a PostHog project API key. It starts with phc_ (Settings → Project → Project API key)." };
  }

  await db.$transaction([
    db.cmsContent.upsert({ where: { key: "analytics.posthog.key" }, update: { value: key }, create: { key: "analytics.posthog.key", value: key } }),
    db.cmsContent.upsert({ where: { key: "analytics.posthog.region" }, update: { value: region }, create: { key: "analytics.posthog.region", value: region } }),
  ]);

  revalidateTag(CMS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}
