"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin } from "@/lib/auth/roles";
import { CMS_FIELDS, CMS_TAG } from "@/lib/cms";
import { parsePromo, PROMO_KEY, type Promo } from "@/lib/promo";

export async function saveCmsAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return;

  const key = String(formData.get("key") ?? "");
  const value = String(formData.get("value") ?? "");
  if (!CMS_FIELDS.some((f) => f.key === key)) return;

  await db.cmsContent.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });

  revalidateTag(CMS_TAG);
  revalidatePath("/admin/content");
  revalidatePath("/");
}

export type SettingsState = { ok?: boolean; error?: string } | undefined;

/** Save every contact/social field from the Site settings form at once. */
export async function saveSiteSettingsAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return { error: "Not allowed." };

  const fields = CMS_FIELDS.filter((f) => f.group === "contact" || f.group === "social");
  for (const f of fields) {
    const value = String(formData.get(f.key) ?? "").trim();
    if (f.group === "social" && value && !/^https?:\/\/[^\s]+$/i.test(value)) {
      return { error: `${f.label}: enter a full link starting with https://` };
    }
  }

  await db.$transaction(
    fields.map((f) => {
      const value = String(formData.get(f.key) ?? "").trim();
      return db.cmsContent.upsert({ where: { key: f.key }, update: { value }, create: { key: f.key, value } });
    }),
  );

  revalidateTag(CMS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}

export type PromoState = { ok?: boolean; error?: string } | undefined;

const linkOk = (v: string) => v === "" || v.startsWith("/") || /^https:\/\/[^\s]+$/i.test(v);

/** Save the promotion popup shown on the website. */
export async function savePromoAction(_prev: PromoState, formData: FormData): Promise<PromoState> {
  const session = await auth();
  if (!session?.user || !canAccessAdmin(session.user.role)) return { error: "Not allowed." };

  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const promo: Promo = {
    enabled: formData.get("enabled") === "on",
    ribbon: text("ribbon"),
    title: text("title"),
    features: text("features")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean),
    headline: text("headline"),
    subheadline: text("subheadline"),
    note: text("note"),
    primaryLabel: text("primaryLabel"),
    primaryHref: text("primaryHref"),
    secondaryLabel: text("secondaryLabel"),
    secondaryHref: text("secondaryHref"),
    delay: Number(text("delay") || 0),
  };

  if (!promo.title) return { error: "Add a title." };
  if (promo.features.length > 10) return { error: "Use at most 10 checklist lines." };
  if (!Number.isFinite(promo.delay) || promo.delay < 0 || promo.delay > 120) return { error: "Delay must be 0 to 120 seconds." };
  if (!linkOk(promo.primaryHref) || !linkOk(promo.secondaryHref)) {
    return { error: "Button links must start with / (a page on this site) or https://." };
  }

  const value = JSON.stringify(parsePromo(JSON.stringify(promo)));
  await db.cmsContent.upsert({ where: { key: PROMO_KEY }, update: { value }, create: { key: PROMO_KEY, value } });

  revalidateTag(CMS_TAG);
  revalidatePath("/", "layout");
  return { ok: true };
}
