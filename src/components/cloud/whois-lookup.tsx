"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, Loader2, Lock, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WhoisResult } from "@/lib/whois";

function formatDate(value: string | null) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** "clientTransferProhibited" / "client transfer prohibited" -> "Client transfer prohibited" */
function prettyStatus(s: string) {
  const words = s
    .replace(/https?:\/\/\S+/, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-border py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium text-foreground">{children}</dd>
    </div>
  );
}

export function WhoisLookup() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WhoisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function lookup(value: string) {
    const q = value.trim();
    if (!q) return;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const res = await fetch(`/api/domains/whois?domain=${encodeURIComponent(q)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed");
      setData(json as WhoisResult);
      const url = new URL(window.location.href);
      url.searchParams.set("domain", (json as WhoisResult).domain);
      window.history.replaceState(null, "", url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sorry, the lookup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Shareable links: /cloud/domains/whois?domain=example.com runs the lookup.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("domain");
    if (initial) {
      setQuery(initial);
      void lookup(initial);
    }
  }, []);

  const created = formatDate(data?.created ?? null);
  const updated = formatDate(data?.updated ?? null);
  const expires = formatDate(data?.expires ?? null);

  return (
    <div className="mx-auto max-w-3xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(query);
        }}
        className="rounded-2xl border border-border bg-surface-muted p-8 shadow-[var(--shadow-soft)] sm:p-10"
      >
        <label htmlFor="whois-domain" className="kicker">
          Domain to look up
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="whois-domain"
              type="text"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="yourbusiness.com"
              className="h-12 w-full rounded-2xl border border-border bg-surface pl-11 pr-4 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12"
            />
          </div>
          <Button type="submit" size="lg" disabled={loading || !query.trim()}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loading ? "Looking up" : "Look up"}
          </Button>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Results come live from the domain&apos;s registry. Owner details are usually hidden by privacy rules.
        </p>
      </form>

      <div aria-live="polite">
        {error && (
          <p className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-500/8 px-5 py-4 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </p>
        )}

        {data && (
          <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">WHOIS result</p>
                <p className="mt-1 break-all font-display text-2xl text-foreground">{data.domain}</p>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium",
                  data.registered === false
                    ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                    : "bg-plum-600/10 text-plum-700 dark:text-plum-300",
                )}
              >
                {data.registered === false ? <Check className="size-4" /> : <Lock className="size-4" />}
                {data.registered === false ? "Available" : data.registered ? "Registered" : "Status unclear"}
              </span>
            </div>

            {data.registered === false ? (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
                <p className="text-sm text-muted-foreground">Nobody has registered this domain yet. It can be yours.</p>
                <Button href={`/cloud/domains?q=${encodeURIComponent(data.domain)}`} withArrow>
                  Register it
                </Button>
              </div>
            ) : (
              <dl className="mt-6">
                {data.registrar && <Row label="Registrar">{data.registrar}</Row>}
                {created && <Row label="Registered on">{created}</Row>}
                {expires && <Row label="Expires on">{expires}</Row>}
                {updated && <Row label="Last updated">{updated}</Row>}
                {data.nameservers.length > 0 && (
                  <Row label="Name servers">
                    <ul className="space-y-0.5">
                      {data.nameservers.map((ns) => (
                        <li key={ns} className="font-mono text-[13px]">
                          {ns}
                        </li>
                      ))}
                    </ul>
                  </Row>
                )}
                {data.status.length > 0 && (
                  <Row label="Status">
                    <ul className="flex flex-wrap gap-1.5">
                      {data.status.map((s) => (
                        <li key={s} className="rounded-full border border-border px-2.5 py-0.5 text-xs font-normal">
                          {prettyStatus(s)}
                        </li>
                      ))}
                    </ul>
                  </Row>
                )}
                {data.dnssec !== null && <Row label="DNSSEC">{data.dnssec ? "Signed" : "Not signed"}</Row>}
              </dl>
            )}

            {data.raw && data.registered !== false && (
              <details className="group mt-4 border-t border-border pt-4">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
                  <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                  Full WHOIS record
                </summary>
                <pre className="mt-3 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-surface-muted p-4 font-mono text-xs leading-relaxed text-muted-foreground">
                  {data.raw}
                </pre>
              </details>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
