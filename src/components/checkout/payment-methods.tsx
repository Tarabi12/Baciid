"use client";

import { useState } from "react";
import { paymentMethods } from "@/lib/content/payments";

/**
 * Client payment-method picker. Uses explicit state so the selected card,
 * radio dot, and highlight are always reliable. The radio inputs still submit
 * `method` with the surrounding server-action form.
 */
export function PaymentMethods() {
  const [selected, setSelected] = useState("");

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {paymentMethods.map((m) => {
        const active = selected === m.id;
        return (
          <label
            key={m.id}
            className={`flex h-full cursor-pointer items-start gap-3 rounded-2xl border bg-surface p-4 transition-all ${
              active ? "border-plum-600 ring-2 ring-plum-600/25" : "border-border hover:border-plum-600/40"
            }`}
          >
            <input
              type="radio"
              name="method"
              value={m.id}
              required
              checked={active}
              onChange={() => setSelected(m.id)}
              className="sr-only"
            />
            <span
              className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                active ? "border-plum-600" : "border-border"
              }`}
              aria-hidden
            >
              <span
                className={`size-2.5 rounded-full bg-plum-600 transition-transform ${active ? "scale-100" : "scale-0"}`}
              />
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{m.name}</p>
              <p className="text-xs text-muted-foreground">{m.hint}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-plum-700">{m.number}</p>
            </div>
          </label>
        );
      })}
    </div>
  );
}
