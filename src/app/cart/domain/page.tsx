import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Globe, Link2 } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getCart } from "@/lib/cart/cart";
import { addDomainToCartAction, setHostingDomainAction } from "@/lib/cart/actions";
import { domainYearlyPrice } from "@/lib/content/hosting";
import { DomainSearch } from "@/components/cloud/domain-search";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Choose a domain" };

export default async function HostingDomainPage({ searchParams }: { searchParams: Promise<{ item?: string; error?: string; domain?: string }> }) {
  const { item, error, domain: wanted } = await searchParams;
  const items = await getCart();
  const line = items.find((i) => i.id === item && i.kind === "HOSTING");
  if (!line) redirect("/cart");

  // Quick picks: domains already in the cart, and (if signed in) domains on the account.
  const session = await auth();
  const owned = session?.user
    ? await db.customerService.findMany({
        where: { account: { userId: session.user.id }, type: "DOMAIN", status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        select: { label: true },
      })
    : [];
  const picks = Array.from(
    new Set([
      ...items.filter((i) => i.kind === "DOMAIN").map((i) => i.ref),
      ...owned.map((s) => s.label.replace(/\s*\(domain\)\s*$/i, "").toLowerCase()),
    ]),
  );

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <Link href="/cart" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to cart
      </Link>

      <p className="mt-8 text-[12px] font-medium uppercase tracking-[0.14em] text-plum-700">Step 2 of 3 · Domain</p>
      <h1 className="mt-3 font-display text-3xl text-foreground sm:text-4xl">Which domain is your website for?</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Your <span className="font-medium text-foreground">{line.label}</span> needs a domain. We set up the hosting on it as soon as your
        payment is confirmed.
      </p>

      {error === "invalid" && (
        <p role="alert" className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          That doesn&apos;t look like a domain. Enter it like <span className="font-mono">yourbusiness.so</span>.
        </p>
      )}

      {error === "unregistered" && wanted && (
        <div role="alert" className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-4 text-sm text-amber-800 dark:text-amber-200">
          <p>
            <span className="font-mono font-medium">{wanted}</span> isn&apos;t registered yet, so nobody owns it and it can&apos;t show a website.
            Register it with your hosting and we&apos;ll set both up together.
          </p>
          <form action={addDomainToCartAction} className="mt-3">
            <input type="hidden" name="domain" value={wanted} />
            <input type="hidden" name="tld" value={wanted.slice(wanted.indexOf("."))} />
            <input type="hidden" name="forItem" value={line.id} />
            <Button type="submit" size="sm">
              Register {wanted} · ${domainYearlyPrice(wanted.slice(wanted.indexOf("."))).toFixed(2)}/yr
            </Button>
          </form>
        </div>
      )}

      {picks.length > 0 && (
        <div className="mt-8 rounded-2xl border border-plum-600/25 bg-plum-600/[0.04] p-5">
          <p className="text-sm font-medium text-foreground">Use one of your domains</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {picks.map((d) => (
              <form key={d} action={setHostingDomainAction}>
                <input type="hidden" name="item" value={line.id} />
                <input type="hidden" name="domain" value={d} />
                <button className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-surface px-4 font-mono text-sm text-foreground transition-colors hover:border-plum-600 hover:text-plum-700">
                  <Globe className="size-4" /> {d}
                </button>
              </form>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-7">
          <span className="flex size-10 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700">
            <Globe className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-xl text-foreground">Register a new domain</h2>
          <p className="mt-1 text-sm text-muted-foreground">Search for a name. It&apos;s added to your cart and used for this hosting.</p>
          <div className="mt-5">
            <DomainSearch compact forItem={line.id} actionLabel="Use this domain" />
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-border bg-surface p-6 sm:p-7">
          <span className="flex size-10 items-center justify-center rounded-lg bg-plum-600/10 text-plum-700">
            <Link2 className="size-5" />
          </span>
          <h2 className="mt-4 font-display text-xl text-foreground">I already own a domain</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Registered somewhere else? We&apos;ll send you the nameservers to point it to your new hosting.
          </p>
          <form action={setHostingDomainAction} className="mt-5 space-y-3">
            <input type="hidden" name="item" value={line.id} />
            <input
              name="domain"
              required
              defaultValue={line.domain ?? ""}
              placeholder="yourbusiness.so"
              autoComplete="off"
              className="h-11 w-full rounded-xl border border-border bg-surface px-4 font-mono text-base outline-none transition-all placeholder:font-sans placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12"
            />
            <Button type="submit" className="w-full">
              Use this domain
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
