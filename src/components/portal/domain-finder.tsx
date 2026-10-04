"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Loader2, Search, X } from "lucide-react";
import { addDomainToCartAction } from "@/lib/cart/actions";
import { domainRenewalPrice, suggestedTlds } from "@/lib/content/hosting";
import type { DomainResult, DomainSearchResult } from "@/lib/services/reseller/types";
import { cn } from "@/lib/utils";

function usd(n: number | null) {
  if (n == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function AddButton({ r, large }: { r: DomainResult; large?: boolean }) {
  if (r.status === "unavailable") {
    return <span className="text-[13px] text-muted-foreground">Registered</span>;
  }
  return (
    <form action={addDomainToCartAction}>
      <input type="hidden" name="domain" value={r.domain} />
      <input type="hidden" name="tld" value={r.tld} />
      <button
        type="submit"
        className={cn(
          "inline-flex items-center justify-center rounded-md font-medium transition-colors",
          large ? "h-10 bg-plum-600 px-5 text-sm text-white hover:bg-plum-700" : "h-8 border border-border bg-surface px-3 text-[13px] text-foreground hover:bg-surface-muted",
        )}
      >
        Add to cart
      </button>
    </form>
  );
}

export function DomainFinder({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DomainSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(q: string) {
    const term = q.trim();
    if (!term) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/domains/search?q=${encodeURIComponent(term)}`);
      const json = await res.json();
      if (!res.ok || json.error) throw new Error(json.error || "Search failed");
      setData(json as DomainSearchResult);
    } catch {
      setError("We couldn't check availability right now. Please try again in a moment.");
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialQuery) run(initialQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const base = query.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\..*$/, "");
  const exact = data?.exact ?? null;
  const others = data?.suggestions ?? [];

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(query);
        }}
        className="rounded-lg border border-border bg-surface p-4 sm:p-5"
      >
        <label htmlFor="domain-q" className="text-[13px] font-medium text-foreground">
          Search for a domain
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" />
            <input
              id="domain-q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="yourbusiness or yourbusiness.so"
              autoComplete="off"
              spellCheck={false}
              className="h-12 w-full rounded-md border border-border bg-surface pl-11 pr-3 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-plum-600 focus:ring-2 focus:ring-plum-600/15"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-plum-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-plum-700 disabled:opacity-60"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            Check availability
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[12px] text-muted-foreground">Try an extension</span>
          {suggestedTlds.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                const next = `${base || "yourbusiness"}${t}`;
                setQuery(next);
                run(next);
              }}
              className="rounded border border-border px-2 py-0.5 text-[12px] font-medium text-foreground transition-colors hover:border-plum-600 hover:text-plum-700"
            >
              {t}
            </button>
          ))}
        </div>
      </form>

      {error && (
        <p className="mt-4 rounded-md border border-red-500/30 bg-red-500/[0.06] px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}

      {loading && !data && (
        <div className="mt-4 space-y-2" aria-hidden>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-md bg-surface-muted" />
          ))}
        </div>
      )}

      {data && (
        <div className={cn("mt-5 space-y-5", loading && "opacity-60")}>
          {exact && (
            <div
              className={cn(
                "flex flex-col gap-4 rounded-lg border p-5 sm:flex-row sm:items-center sm:justify-between",
                exact.status === "unavailable" ? "border-border bg-surface" : "border-plum-600/40 bg-plum-600/[0.04]",
              )}
            >
              <div className="min-w-0">
                <p className="flex items-center gap-2 text-[13px] font-medium">
                  {exact.status === "unavailable" ? (
                    <>
                      <X className="size-4 text-red-500" /> <span className="text-muted-foreground">Already registered</span>
                    </>
                  ) : (
                    <>
                      <Check className="size-4 text-emerald-500" /> <span className="text-emerald-700 dark:text-emerald-400">Available</span>
                    </>
                  )}
                </p>
                <p className="mt-1 truncate text-xl font-semibold tracking-tight text-foreground">{exact.domain}</p>
                {exact.status !== "unavailable" ? (
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    {usd(exact.price)} first year · renews at {usd(domainRenewalPrice(exact.tld))}/yr
                  </p>
                ) : (
                  <p className="mt-1 text-[13px] text-muted-foreground">
                    Own this domain elsewhere?{" "}
                    <Link href="/cloud/domains/transfer" className="font-medium text-plum-700 hover:underline">
                      Transfer it to Baciid
                    </Link>
                  </p>
                )}
              </div>
              <AddButton r={exact} large />
            </div>
          )}

          {others.length > 0 && (
            <div className="overflow-hidden rounded-lg border border-border bg-surface">
              <div className="border-b border-border px-5 py-3">
                <p className="text-[15px] font-semibold text-foreground">Compare extensions</p>
              </div>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/50 text-[12px] text-muted-foreground">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Domain</th>
                    <th className="px-5 py-2.5 font-medium">Availability</th>
                    <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">First year</th>
                    <th className="hidden px-5 py-2.5 text-right font-medium md:table-cell">Renewal</th>
                    <th className="px-5 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {others.map((r) => (
                    <tr key={r.domain} className="transition-colors hover:bg-surface-muted/40">
                      <td className="px-5 py-3 font-medium text-foreground">{r.domain}</td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1.5 text-[13px]">
                          <span className={cn("size-1.5 rounded-full", r.status === "unavailable" ? "bg-muted-foreground/50" : r.status === "premium" ? "bg-amber-500" : "bg-emerald-500")} />
                          {r.status === "unavailable" ? "Registered" : r.status === "premium" ? "Premium" : "Available"}
                        </span>
                      </td>
                      <td className="hidden px-5 py-3 text-right tabular-nums sm:table-cell">{r.status === "unavailable" ? "—" : usd(r.price)}</td>
                      <td className="hidden px-5 py-3 text-right tabular-nums text-muted-foreground md:table-cell">
                        {r.status === "unavailable" ? "—" : `${usd(domainRenewalPrice(r.tld))}/yr`}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <AddButton r={r} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="text-[12px] text-muted-foreground">
            Availability is checked live with our registry partner. Prices are per year in USD; renewal prices apply from the second year.
          </p>
        </div>
      )}
    </div>
  );
}
