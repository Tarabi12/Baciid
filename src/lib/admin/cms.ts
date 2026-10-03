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
