// Promote/set a user's role by email.
// Usage:  node --env-file=.env scripts/set-role.mjs <email> [ROLE]
// ROLE defaults to SUPERADMIN. Valid: CUSTOMER | STAFF | ADMIN | SUPERADMIN
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const email = (process.argv[2] || "").toLowerCase().trim();
const role = (process.argv[3] || "SUPERADMIN").toUpperCase();

const VALID = ["CUSTOMER", "STAFF", "ADMIN", "SUPERADMIN"];

async function main() {
  if (!email) throw new Error("Provide an email: node --env-file=.env scripts/set-role.mjs you@example.com SUPERADMIN");
  if (!VALID.includes(role)) throw new Error(`Invalid role "${role}". Use one of: ${VALID.join(", ")}`);

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, email: true, role: true } });
  if (!user) throw new Error(`No user found with email "${email}". Register at /register first, then rerun.`);

  const updated = await prisma.user.update({ where: { email }, data: { role }, select: { email: true, role: true } });
  console.log(`OK — ${updated.email} is now ${updated.role}`);
}

main()
  .catch((e) => {
    console.error("ERROR:", e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
