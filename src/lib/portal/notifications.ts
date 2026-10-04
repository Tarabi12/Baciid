"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function markAllNotificationsReadAction(): Promise<void> {
  const session = await auth();
  if (!session?.user) return;

  const account = await db.customerAccount.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!account) return;

  await db.notification.updateMany({
    where: { accountId: account.id, read: false },
    data: { read: true },
  });
  revalidatePath("/portal/notifications");
  revalidatePath("/portal", "layout");
}
