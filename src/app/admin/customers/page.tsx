import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { PageHeading } from "@/components/dashboard/page-heading";
import { CreateCustomerForm } from "@/components/admin/create-customer-form";

export const metadata: Metadata = { title: "Customers" };

async function getCustomers() {
  try {
    return await db.customerAccount.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        createdAt: true,
        user: { select: { name: true, email: true, role: true } },
        company: { select: { name: true } },
        _count: { select: { services: true, orders: true } },
      },
    });
  } catch {
    return [];
  }
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title="Customers" description="All customer accounts, their services, and billing." />

      {customers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center text-sm text-muted-foreground">
          No customer accounts yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">Company</th>
                <th className="px-5 py-3 font-semibold">Services</th>
                <th className="hidden px-5 py-3 font-semibold sm:table-cell">Joined</th>
                <th className="px-5 py-3 font-semibold sr-only">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-surface-muted/50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-foreground">{c.user.name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{c.user.email}</p>
                  </td>
                  <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">{c.company?.name || "—"}</td>
                  <td className="px-5 py-4 text-muted-foreground">{c._count.services}</td>
                  <td className="hidden px-5 py-4 text-muted-foreground sm:table-cell">{formatDate(c.createdAt)}</td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/customers/${c.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-plum-700 hover:underline"
                    >
                      View <ArrowRight className="size-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section className="mt-10">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">New customer</h2>
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <CreateCustomerForm />
        </div>
      </section>
    </div>
  );
}
