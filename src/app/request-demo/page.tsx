import type { Metadata } from "next";
import { Check } from "lucide-react";
import { RequestDemoForm } from "@/components/demo/request-demo-form";

export const metadata: Metadata = {
  alternates: { canonical: "/request-demo" },
  title: "Request a demo",
  description:
    "See how Baciid Enterprise can help your business. Request a personalized demo of our business technology, financial, and cloud solutions.",
};

const points = [
  "A walkthrough tailored to your business",
  "Answers to your specific questions",
  "Clear pricing and next steps",
];

export default function RequestDemoPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
      {/* Intro */}
      <div className="text-center">
        <p className="kicker !text-plum-700">Request a demo</p>
        <h1 className="mt-3 text-balance font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">
          See Baciid working for your business.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
          Tell us a little about your business and what you&apos;d like to see. Our team will set up a
          personalized demo and walk you through the solutions that fit your needs, no pressure.
        </p>
        <ul className="mx-auto mt-6 flex max-w-2xl flex-col justify-center gap-3 sm:flex-row sm:gap-6">
          {points.map((p) => (
            <li key={p} className="flex items-center justify-center gap-2">
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-plum-600 text-white">
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className="text-sm text-foreground">{p}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Form */}
      <div className="mt-12 rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-lift)] sm:p-10">
        <RequestDemoForm />
      </div>
    </section>
  );
}
