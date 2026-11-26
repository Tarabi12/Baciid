import { ChevronDown } from "lucide-react";
import type { Faq } from "@/lib/seo";

/** Accordion of questions and answers (answers stay in the HTML for search engines). */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="space-y-3">
      {faqs.map((f) => (
        <details
          key={f.q}
          className="group rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-soft)] transition-colors open:border-plum-600/60 sm:p-6"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[1.05rem] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
            <h3>{f.q}</h3>
            <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
          </summary>
          <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
