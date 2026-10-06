import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Clock } from "lucide-react";
import { auth } from "@/auth";
import { getCart, cartTotalCents } from "@/lib/cart/cart";
import { placeOrderAction } from "@/lib/cart/actions";
import { PaymentMethods } from "@/components/checkout/payment-methods";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Checkout" };

function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/checkout");

  const items = await getCart();
  if (items.length === 0) redirect("/cart");

  const total = cartTotalCents(items);
  const { error } = await searchParams;

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">Checkout</h1>
      <p className="mt-2 text-muted-foreground">Choose how you&apos;d like to pay. We confirm payments manually.</p>

      <form action={placeOrderAction} className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div>
          {error === "method" && (
            <p className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
              Please choose a payment method.
            </p>
          )}

          <h2 className="mb-3 font-display text-lg font-semibold text-foreground">Payment method</h2>
          <PaymentMethods />

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-plum-600/25 bg-plum-600/5 p-4 text-sm text-muted-foreground">
            <Clock className="mt-0.5 size-4 shrink-0 text-plum-700" />
            <p>
              After you place the order, you&apos;ll get payment instructions. Once our team confirms your
              payment, your service is activated, usually within a few hours.
            </p>
          </div>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
          <h2 className="font-display text-lg font-semibold text-foreground">Order summary</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {i.label}
                  {i.domain && <span className="block font-mono text-xs text-foreground/80">{i.domain}</span>}
                </span>
                <span className="font-medium text-foreground">{money(i.priceCents * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-border pt-3 text-base">
            <span className="font-semibold text-foreground">Total</span>
            <span className="font-display font-bold text-foreground">{money(total)}</span>
          </div>
          <Button type="submit" size="lg" withArrow className="mt-6 w-full">
            Place order
          </Button>
        </aside>
      </form>
    </section>
  );
}
