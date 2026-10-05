"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { canAccessAdmin } from "@/lib/auth/roles";
import { CMS_FIELDS, CMS_TAG } from "@/lib/cms";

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
