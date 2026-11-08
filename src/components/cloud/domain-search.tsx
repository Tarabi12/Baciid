"use client";

import { useEffect, useState } from "react";
import { Search, Loader2, Check, X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatCurrency } from "@/lib/utils";
import { addDomainToCartAction } from "@/lib/cart/actions";
import type { DomainResult, DomainSearchResult } from "@/lib/services/reseller/types";

const statusMeta: Record<
  DomainResult["status"],
  { label: string; icon: typeof Check; className: string }
> = {
  available: { label: "Available", icon: Check, className: "text-plum-700 bg-plum-600/10" },
  unavailable: { label: "Taken", icon: X, className: "text-rose-600 bg-rose-500/10" },
  premium: { label: "Premium", icon: Star, className: "text-amber-600 bg-amber-500/12" },
};

type RowOptions = { forItem?: string; actionLabel?: string };

function DomainRow({ result, forItem, actionLabel = "Add to cart" }: { result: DomainResult } & RowOptions) {
  const meta = statusMeta[result.status];
  const Ico = meta.icon;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3.5">
      <div className="flex items-center gap-3">
        <span className={cn("inline-flex size-8 items-center justify-center rounded-lg", meta.className)}>
          <Ico className="size-4" />
        </span>
        <div>
          <p className="font-medium">{result.domain}</p>
          <p className="text-xs text-muted-foreground">{meta.label}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">
          {result.price != null ? (
            <span className="font-semibold text-foreground">
              {formatCurrency(result.price, result.currency)}
              <span className="font-normal text-muted-foreground">/yr</span>
            </span>
          ) : (
            "Pricing on request"
          )}
        </span>
        {result.status !== "unavailable" && (
          <form action={addDomainToCartAction}>
            <input type="hidden" name="domain" value={result.domain} />
            <input type="hidden" name="tld" value={result.tld} />
            {forItem && <input type="hidden" name="forItem" value={forItem} />}
            <Button type="submit" size="sm" variant={result.status === "premium" ? "outline" : "primary"}>
              {actionLabel}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

export function DomainSearch({
  compact = false,
  forItem,
  actionLabel,
  fromUrl = false,
}: { compact?: boolean; /** Run a search for ?q= on load (one instance per page). */ fromUrl?: boolean } & RowOptions) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DomainSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function search(value: string) {
    const q = value.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/domains/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error("Search failed");
      setData((await res.json()) as DomainSearchResult);
    } catch {
      setError("Sorry, we couldn't complete the search. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void search(query);
  }

  useEffect(() => {
    if (!fromUrl) return;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      setQuery(q);
      void search(q);
    }
  }, [fromUrl]);

  return (
    <div className="w-full">
      <form onSubmit={onSubmit}>
        <div className="flex items-center gap-2 rounded-2xl border border-border bg-surface p-1.5 pl-4 shadow-[var(--shadow-soft)] transition-all focus-within:border-plum-600 focus-within:ring-4 focus-within:ring-plum-600/12">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input
            type="text"
            inputMode="url"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your domain, e.g. yourbusiness.com"
            aria-label="Search your domain"
            className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70"
          />
          <Button type="submit" disabled={loading} className="h-10 shrink-0 px-5">
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Searching
              </>
            ) : (
              "Search"
            )}
          </Button>
        </div>
      </form>

      {!compact && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground/70">
            Popular
          </span>
          {[".com", ".net", ".org", ".so", ".co", ".uk"].map((ext) => (
            <button
              key={ext}
              type="button"
              onClick={() => {
                const base = query.trim().replace(/\..*$/, "") || "yourbusiness";
                setQuery(base + ext);
              }}
              className="rounded-full border border-border bg-surface px-3 py-1 text-sm font-semibold text-foreground transition-colors hover:border-plum-600 hover:text-plum-700"
            >
              {ext}
            </button>
          ))}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

      {data && (
        <div className="mt-6 space-y-3">
          {data.exact && <DomainRow result={data.exact} forItem={forItem} actionLabel={actionLabel} />}
          {data.suggestions.length > 0 && (
            <>
              <p className="pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Other options
              </p>
              {data.suggestions.map((r) => (
                <DomainRow key={r.domain} result={r} forItem={forItem} actionLabel={actionLabel} />
              ))}
            </>
          )}
          <p className="pt-2 text-xs text-muted-foreground">
            Availability and pricing are provided by our reseller network and confirmed at checkout.
          </p>
        </div>
      )}
    </div>
  );
}
