import { Smartphone } from "lucide-react";

/**
 * Manual (mobile-money) payment instructions shown on an unpaid invoice, for
 * the method the customer chose at checkout. The `number` comes from
 * src/lib/content/payments.ts (PLACEHOLDER — replace with real merchant numbers).
 */
export function PaymentInstructions({
  methodName,
  methodNumber,
  reference,
  amount,
}: {
  methodName: string;
  methodNumber: string;
  reference: string;
  amount: string;
}) {
  const rows = [
    { label: "Method", value: methodName },
    { label: "Send to", value: methodNumber },
    { label: "Amount", value: amount },
    { label: "Reference", value: reference },
  ];
  return (
    <div className="rounded-2xl border border-plum-600/25 bg-plum-600/5 p-6">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex size-9 items-center justify-center rounded-lg bg-plum-600/12 text-plum-700">
          <Smartphone className="size-[18px]" strokeWidth={1.9} />
        </span>
        <h3 className="font-display text-base font-semibold text-foreground">Pay with {methodName}</h3>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Send the amount below to the number shown, using your invoice number as the reference. Once
        our team confirms it, your service is activated automatically.
      </p>
      <dl className="mt-4 divide-y divide-plum-600/15 overflow-hidden rounded-xl border border-plum-600/15 bg-surface">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
            <dt className="text-muted-foreground">{r.label}</dt>
            <dd className="font-semibold text-foreground">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
