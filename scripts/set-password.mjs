// Reset a user's password.
// Usage: node --env-file=.env scripts/set-password.mjs <email> [password]
// If no password is given, a readable temporary one is generated and printed.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();
const email = (process.argv[2] || "").toLowerCase().trim();
let password = process.argv[3];

function tempPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(12);
  let out = "";
  for (let i = 0; i < 12; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

async function main() {
  if (!email) throw new Error("Provide an email: node --env-file=.env scripts/set-password.mjs you@example.com");
  if (!password) password = tempPassword();

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!existing) throw new Error(`No user found with email "${email}".`);

  const passwordHash = await bcrypt.hash(password, 12);
  const u = await prisma.user.update({ where: { email }, data: { passwordHash }, select: { email: true, role: true } });

  console.log(`OK — password reset for ${u.email} (${u.role})`);
  console.log(`Temporary password: ${password}`);
  console.log("Sign in at https://baciid.com/login and change it in Settings.");
}

main()
  .catch((e) => {
    console.error("ERROR:", e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
