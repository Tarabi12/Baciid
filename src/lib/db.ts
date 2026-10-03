import { PrismaClient } from "@prisma/client";

/**
 * PostgreSQL client singleton (avoids exhausting connections in dev with HMR).
 * Import `db` in server code only.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
