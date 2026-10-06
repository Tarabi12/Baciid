// Remove TEST commerce data (services, orders, invoices, payments, notifications)
// from ONE account, so it can be tested again with real data.
// The user, their login, company profile and support tickets are kept.
//
// Preview (deletes nothing):
//   node --env-file=.env scripts/clear-test-data.mjs you@example.com
// Delete for real:
//   node --env-file=.env scripts/clear-test-data.mjs you@example.com --confirm
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const email = (process.argv[2] || "").toLowerCase().trim();
const confirm = process.argv.includes("--confirm");

async function main() {
  if (!email || email.startsWith("--")) {
    throw new Error("Usage: node --env-file=.env scripts/clear-test-data.mjs <email> [--confirm]");
  }

  const account = await db.customerAccount.findFirst({
    where: { user: { email } },
    select: { id: true, user: { select: { email: true, role: true } } },
  });
  if (!account) throw new Error(`No customer account for ${email}.`);

  const where = { accountId: account.id };
  const [services, orders, invoices, payments, notifications] = await Promise.all([
    db.customerService.findMany({ where, select: { label: true, type: true, status: true } }),
    db.order.findMany({ where, select: { number: true, status: true, total: true } }),
    db.invoice.findMany({ where, select: { number: true, status: true } }),
    db.payment.count({ where }),
    db.notification.count({ where }),
  ]);

  console.log(`Account: ${account.user.email} (${account.user.role})`);
  console.log(`\nServices (${services.length}):`);
  for (const s of services) console.log(`  - ${s.type.padEnd(8)} ${s.label}  [${s.status}]`);
  console.log(`\nOrders (${orders.length}):`);
  for (const o of orders) console.log(`  - ${o.number}  $${(o.total / 100).toFixed(2)}  [${o.status}]`);
  console.log(`\nInvoices (${invoices.length}): ${invoices.map((i) => i.number).join(", ") || "none"}`);
  console.log(`Payments: ${payments}`);
  console.log(`Notifications: ${notifications}`);
  console.log("\nKept: the user, login, company profile and support tickets.");

  if (!confirm) {
    console.log("\nDRY RUN — nothing was deleted. Add --confirm to delete the items above.");
    return;
  }

  // Order matters: payments -> invoices -> services (cascades hosting/domain/
  // renewal rows) -> orders (cascades order items) -> notifications.
  const result = await db.$transaction([
    db.payment.deleteMany({ where }),
    db.invoice.deleteMany({ where }),
    db.customerService.deleteMany({ where }),
    db.order.deleteMany({ where }),
    db.notification.deleteMany({ where }),
  ]);
  const [p, i, s, o, n] = result.map((r) => r.count);
  console.log(`\nDeleted: ${s} services, ${o} orders, ${i} invoices, ${p} payments, ${n} notifications.`);
}

main()
  .catch((e) => {
    console.error("ERROR:", e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
