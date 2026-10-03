import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata: Metadata = {
  title: "FAQs",
  description:
    "Answers to common questions about Baciid Enterprise's services, products, hosting, and domains.",
};

const faqs: { q: string; a: string }[] = [
  {
    q: "What does Baciid Enterprise do?",
    a: "We bring business technology, financial services, branding, and cloud together into one practical partner, helping businesses get organized, get online, and make better decisions.",
  },
  {
    q: "Is TimeSheet Accountant part of your services?",
    a: "TimeSheet Accountant is our business and financial management product family. It runs as a separate application, and we present it on this site alongside our services.",
  },
  {
    q: "How does hosting and domain pricing work?",
    a: "Hosting is billed yearly and domains are priced per year. The prices shown are placeholders for layout, and final availability and pricing are confirmed from our reseller network at checkout.",
  },
  {
    q: "Can you build a system around our specific workflows?",
    a: "Yes. Alongside our standard solutions we design custom business systems shaped around your operations, reporting needs, and structure.",
  },
  {
    q: "How do I get started?",
    a: "Tell us about your business through the contact page. We'll review what you need and recommend a practical way forward.",
  },
];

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
