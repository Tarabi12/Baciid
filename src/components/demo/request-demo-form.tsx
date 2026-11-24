"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2 } from "lucide-react";
import { requestDemoAction, type DemoState } from "@/lib/demo";
import { Button } from "@/components/ui/button";

const field =
  "h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12";
const area =
  "w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12";
const label = "mb-1.5 block text-sm font-semibold text-foreground";
const optional = <span className="font-normal text-muted-foreground">(optional)</span>;

const products = [
  "TimeSheet Accountant",
  "ERP Solutions",
  "Custom Business Systems",
  "Web / Mobile Development",
  "Branding & Media",
  "Audit & Accounting",
  "Cloud, Hosting & Domains",
  "Not sure yet",
];
const industries = [
  "Retail", "Restaurant / Hospitality", "Real estate", "Wholesale / Distribution",
  "Manufacturing", "Services", "Finance", "Healthcare", "Education", "NGO / Government", "Other",
];
const teamSizes = ["1–5", "6–20", "21–50", "51–200", "200+"];
const contactMethods = ["Email", "Phone call", "WhatsApp"];
const times = ["Morning", "Afternoon", "Evening"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5">
      <legend className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</legend>
      {children}
    </fieldset>
  );
}

export function RequestDemoForm() {
  const [state, action, pending] = useActionState<DemoState, FormData>(requestDemoAction, undefined);
  const productRef = useRef<HTMLSelectElement>(null);

  // /request-demo?product=timesheet (e.g. from the promotion popup) preselects the product.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("product")?.toLowerCase();
    const match = wanted && products.find((p) => p.toLowerCase().includes(wanted));
    if (match && productRef.current) productRef.current.value = match;
  }, []);

  if (state?.success) {
    return (
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-10 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="size-6" />
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold text-foreground">Request received</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Thank you. Our team will reach out shortly to schedule your demo.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-8">
      {state?.error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      )}

      <Section title="Your details">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="d-name" className={label}>Full name</label>
            <input id="d-name" name="name" required placeholder="Your name" className={field} />
          </div>
          <div>
            <label htmlFor="d-job" className={label}>Job title {optional}</label>
            <input id="d-job" name="jobTitle" placeholder="e.g. Owner, Manager" className={field} />
          </div>
          <div>
            <label htmlFor="d-email" className={label}>Work email</label>
            <input id="d-email" name="email" type="email" required placeholder="you@company.com" className={field} />
          </div>
          <div>
            <label htmlFor="d-phone" className={label}>Phone {optional}</label>
            <input id="d-phone" name="phone" type="tel" placeholder="+252 ..." className={field} />
          </div>
          <div>
            <label htmlFor="d-contact" className={label}>Preferred contact {optional}</label>
            <select id="d-contact" name="contactMethod" defaultValue="" className={field}>
              <option value="">Select…</option>
              {contactMethods.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
      </Section>

      <Section title="Your business">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="d-company" className={label}>Company {optional}</label>
            <input id="d-company" name="company" placeholder="Your business" className={field} />
          </div>
          <div>
            <label htmlFor="d-industry" className={label}>Industry {optional}</label>
            <select id="d-industry" name="industry" defaultValue="" className={field}>
              <option value="">Select…</option>
              {industries.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="d-country" className={label}>Country / city {optional}</label>
            <input id="d-country" name="country" placeholder="e.g. Mogadishu, Somalia" className={field} />
          </div>
          <div>
            <label htmlFor="d-website" className={label}>Website {optional}</label>
            <input id="d-website" name="website" type="url" placeholder="https://" className={field} />
          </div>
          <div>
            <label htmlFor="d-team" className={label}>Team size {optional}</label>
            <select id="d-team" name="teamSize" defaultValue="" className={field}>
              <option value="">Select…</option>
              {teamSizes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </Section>

      <Section title="Your demo">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="d-product" className={label}>What would you like a demo of?</label>
            <select ref={productRef} id="d-product" name="product" required defaultValue="" className={field}>
              <option value="" disabled>Choose one…</option>
              {products.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="d-date" className={label}>Date {optional}</label>
              <input id="d-date" name="preferredDate" type="date" className={field} />
            </div>
            <div>
              <label htmlFor="d-time" className={label}>Time {optional}</label>
              <select id="d-time" name="preferredTime" defaultValue="" className={field}>
                <option value="">Any</option>
                {times.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="d-message" className={label}>Anything specific you want to see? {optional}</label>
          <textarea id="d-message" name="message" rows={4} placeholder="Tell us about your goals, current tools, or challenges…" className={area} />
        </div>
      </Section>

      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Sending…" : "Request demo"}</Button>
        <p className="text-xs text-muted-foreground">We&apos;ll only use your details to arrange the demo.</p>
      </div>
    </form>
  );
}
