import { Check, Minus } from "lucide-react";
import { genericTlds, countryTlds, type TldRow } from "@/lib/content/hosting";
import { formatCurrency } from "@/lib/utils";

function TldTable({ title, rows }: { title: string; rows: TldRow[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-soft)]">
      <div className="border-b border-border bg-surface-muted px-6 py-4">
        <h3 className="text-center font-display text-lg font-semibold text-foreground">{title}</h3>
      </div>
      <div className="px-5 sm:px-6">
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-border py-3">
          <span className="kicker text-[0.62rem]">TLD</span>
          <span className="kicker text-[0.62rem]">Free Privacy</span>
          <span className="kicker text-right text-[0.62rem]">Price / Year</span>
        </div>
        {rows.map((r) => (
          <div
            key={r.tld}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-border py-4 last:border-b-0"
          >
            <span className="font-semibold text-plum-700">{r.tld}</span>
            <span className="justify-self-center">
              {r.privacy ? (
                <Check className="size-4 text-plum-700" strokeWidth={3} />
              ) : (
                <Minus className="size-4 text-muted-foreground/50" />
              )}
            </span>
            <span className="text-right">
              <span className="inline-flex items-center gap-2">
                <span className="font-semibold text-foreground">{formatCurrency(r.price)}</span>
                <span className="rounded bg-plum-600 px-1.5 py-0.5 text-[0.58rem] font-bold uppercase tracking-wide text-white">
                  Sale
                </span>
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Renewal {formatCurrency(r.renewal)}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TldPricingTable() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <TldTable title="Generic TLDs" rows={genericTlds} />
      <TldTable title="Country Code TLDs" rows={countryTlds} />
    </div>
  );
}
