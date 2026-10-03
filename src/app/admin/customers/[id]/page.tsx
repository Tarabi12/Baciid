import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Customer" };

function formatDate(d: Date | null) {
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

function money(minor: number, currency: string) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(minor / 100);
}

async function getAccount(id: string) {
  try {
    return await db.customerAccount.findUnique({
      where: { id },
      select: {
        id: true,
        createdAt: true,
        user: { select: { name: true, email: true, phone: true, role: true } },
        company: { select: { name: true, industry: true, country: true, website: true } },
        services: {
          orderBy: { createdAt: "desc" },
          select: { id: true, type: true, label: true, status: true, renewsAt: true },
        },
        orders: {
          orderBy: { createdAt: "desc" },
          select: { id: true, number: true, status: true, total: true, currency: true, createdAt: true },
        },
        invoices: {
          orderBy: { createdAt: "desc" },
          select: { id: true, number: true, status: true, amount: true, currency: true, dueAt: true },
        },
      },
    });
  } catch {
    return null;
  }
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-foreground">{value}</dd>
    </div>
  );
}

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await getAccount(id);
  if (!account) notFound();

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/customers" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to customers
      </Link>

      <h1 className="font-display text-2xl font-bold text-foreground sm:text-3xl">
        {account.user.name || account.user.email}
      </h1>
      <p className="mt-1 text-muted-foreground">Customer since {formatDate(account.createdAt)}</p>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Contact</h2>
          <dl className="grid grid-cols-2 gap-4">
            <Field label="Email" value={account.user.email} />
            <Field label="Phone" value={account.user.phone || "—"} />
            <Field label="Role" value={account.user.role} />
          </dl>
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Company</h2>
          {account.company ? (
            <dl className="grid grid-cols-2 gap-4">
              <Field label="Name" value={account.company.name} />
              <Field label="Industry" value={account.company.industry || "—"} />
              <Field label="Country" value={account.company.country} />
              <Field label="Website" value={account.company.website || "—"} />
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">No company details on file.</p>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
        <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Services ({account.services.length})</h2>
        {account.services.length === 0 ? (
          <p className="text-sm text-muted-foreground">No services yet.</p>
        ) : (
          <ul className="divide-y divide-border">
            {account.services.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-3 text-sm">
                <span className="font-medium text-foreground">{s.label}</span>
                <span className="text-muted-foreground">
                  {s.status.toLowerCase()} · renews {formatDate(s.renewsAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Orders ({account.orders.length})</h2>
          {account.orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {account.orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium text-foreground">#{o.number}</span>
                  <span className="text-muted-foreground">{o.status.toLowerCase()} · {money(o.total, o.currency)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <h2 className="mb-4 font-display text-lg font-semibold text-foreground">Invoices ({account.invoices.length})</h2>
          {account.invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">No invoices yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {account.invoices.map((i) => (
                <li key={i.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium text-foreground">#{i.number}</span>
                  <span className="text-muted-foreground">{i.status.toLowerCase()} · {money(i.amount, i.currency)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
