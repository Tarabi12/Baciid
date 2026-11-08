import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { CtaBand } from "@/components/sections/cta-band";

export const metadata: Metadata = {
  alternates: { canonical: "/faqs" },
  title: "FAQs",
  description:
    "Answers to common questions about Baciid Enterprise's services, products, hosting, and domains.",
};

const faqs: { q: string; a: string }[] = [
  {
    q: "What is Baciid Enterprise?",
    a: "Baciid Enterprise (baciid.com) is a Somali business technology and professional services company. We help businesses get organized, get online and make better decisions with ERP systems, audit and accounting, branding, web development, and domains and hosting, all from one partner.",
  },
  {
    q: "What services does Baciid offer?",
    a: "ERP solutions, audit and accounting, branding and digital content, website and mobile app development, cloud services, IT consulting and support, domain registration, and web hosting (shared, WordPress and VPS) with professional email.",
  },
  {
    q: "Where is Baciid based, and who do you work with?",
    a: "We are based in Somalia and work with businesses and organizations across the country, and with Somali businesses abroad. We work in Somali and English.",
  },
  {
    q: "How do I contact Baciid?",
    a: "Email info@baciid.com, message us on WhatsApp, or use the contact page on baciid.com. Our team will get back to you quickly.",
  },
  {
    q: "Can I register a .so domain with Baciid?",
    a: "Yes. You can search and register .so, .com, .net, .org and many other domain extensions on baciid.com, and manage them, together with hosting and email, from your Baciid account.",
  },
  {
    q: "How does hosting and domain pricing work?",
    a: "Hosting is billed yearly and domains are priced per year. The price you see when you search or add a plan to your cart is the price you pay, and you can pay with local mobile money.",
  },
  {
    q: "Is TimeSheet Accountant part of your services?",
    a: "TimeSheet Accountant is our business and financial management product. It runs as a separate application, and we set it up and support it for our clients.",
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
