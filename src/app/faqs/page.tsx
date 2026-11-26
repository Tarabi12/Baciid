import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { CtaBand } from "@/components/sections/cta-band";
import { generalFaqs } from "@/lib/content/faqs";

export const metadata: Metadata = {
  alternates: { canonical: "/faqs" },
  title: "FAQs",
  description:
    "Answers to common questions about Baciid Enterprise's services, products, hosting, and domains.",
};

const faqs = generalFaqs;

// Lets Google show these answers directly in search results.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function FaqsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Help"
        title="Frequently asked questions."
        description="Quick answers to the questions we hear most. If you need more, our team is one message away."
      />

      <Section>
        <div className="mx-auto max-w-3xl space-y-4">
          {faqs.map((item, i) => (
            <Reveal key={item.q} delay={i * 50}>
              <details className="group rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-colors open:border-plum-600">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </Section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      <CtaBand
        eyebrow="Still have a question?"
        title="We're happy to help."
        description="Reach out and our team will get back to you."
        primary={{ label: "Talk to Us", href: "/contact" }}
        secondary={{ label: "Read the blog", href: "/resources" }}
      />
    </>
  );
}
