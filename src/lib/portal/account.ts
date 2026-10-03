import { db } from "@/lib/db";

/** Profile + company data for the portal settings page. */
export async function getSettingsData(userId: string) {
  return db.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      phone: true,
      account: {
        select: {
          company: {
            select: { name: true, industry: true, country: true, website: true },
          },
        },
      },
    },
  });
}

export type SettingsData = Awaited<ReturnType<typeof getSettingsData>>;
