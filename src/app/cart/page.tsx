import type { Metadata } from "next";
import Link from "next/link";
import { Trash2, ArrowRight, ShoppingCart } from "lucide-react";
import { getCart, cartTotalCents } from "@/lib/cart/cart";
import { removeFromCartAction, clearCartAction } from "@/lib/cart/actions";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your cart" };

function money(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

const notices: Record<string, (d: string) => string> = {
  taken: (d) => `${d} is already registered, so it can't be added to your cart. Try another name.`,
  premium: (d) => `${d} is a premium domain with special pricing. Contact us and we'll arrange it for you.`,
  check: (d) => `We couldn't confirm that ${d} is available right now. Please try again in a minute.`,
  invalid: () => "That item isn't available any more and was removed from your cart.",
};

export default async function CartPage({ searchParams }: { searchParams: Promise<{ notice?: string; domain?: string }> }) {
  const { notice, domain } = await searchParams;
  const message = notice && notices[notice] ? notices[notice](domain ?? "This domain") : null;
  const items = await getCart();
  const total = cartTotalCents(items);

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-foreground sm:text-4xl">Your cart</h1>
      <p className="mt-2 text-muted-foreground">Review your selection before checkout.</p>
      {message && (
        <p role="alert" className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-300">
          {message}
        </p>
      )}

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface-muted p-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
            <ShoppingCart className="size-6" strokeWidth={1.8} />
          </span>
          <p className="mt-4 font-display text-lg font-semibold text-foreground">Your cart is empty</p>
          <p className="mt-1.5 text-sm text-muted-foreground">Add a hosting plan or a domain to get started.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Button href="/cloud/hosting" size="sm">Browse hosting</Button>
            <Button href="/cloud/domains" variant="outline" size="sm">Find a domain</Button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem]">
          {/* Items */}
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{item.label}</p>
                    <p className="mt-0.5 text-xs capitalize text-muted-foreground">
                      {item.kind.toLowerCase()} · billed {item.billingCycle.toLowerCase()}
                    </p>
                    {item.kind === "HOSTING" &&
                      (item.domain ? (
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          For <span className="font-mono text-foreground">{item.domain}</span> ·{" "}
                          <Link href={`/cart/domain?item=${item.id}`} className="font-medium text-plum-700 hover:underline">
                            Change
                          </Link>
                        </p>
                      ) : (
                        <Link
                          href={`/cart/domain?item=${item.id}`}
                          className="mt-1.5 inline-flex items-center rounded-md bg-amber-500/12 px-2.5 py-1 text-sm font-medium text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
                        >
                          Choose a domain for this hosting
                        </Link>
                      ))}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-semibold text-foreground">{money(item.priceCents * item.qty)}</span>
                    <form action={removeFromCartAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        aria-label={`Remove ${item.label}`}
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-red-500/40 hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex justify-end border-t border-border p-4">
              <form action={clearCartAction}>
                <button type="submit" className="text-sm font-medium text-muted-foreground hover:text-red-600">
                  Clear cart
                </button>
              </form>
            </div>
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-lg font-semibold text-foreground">Summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="font-medium text-foreground">{money(total)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tax</dt>
                <dd className="font-medium text-foreground">{money(0)}</dd>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base">
                <dt className="font-semibold text-foreground">Total</dt>
                <dd className="font-display font-bold text-foreground">{money(total)}</dd>
              </div>
            </dl>
            <Button href="/checkout" size="lg" withArrow className="mt-6 w-full">
              Proceed to checkout
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Choose a payment method on the next step.
            </p>
          </aside>
        </div>
      )}

      <div className="mt-8">
        <Link href="/cloud/hosting" className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum-700 hover:underline">
          Continue shopping <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
