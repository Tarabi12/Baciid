import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/sections/cta-band";
import { Icon, type IconName } from "@/components/ui/icon";

export const metadata: Metadata = {
  title: "Transfer Domain",
  description:
    "Transfer your domain to Baciid Cloud and manage everything in one place. Placeholder page until the transfer flow is connected.",
};

const steps: { title: string; description: string; icon: IconName }[] = [
  { title: "Unlock the domain", description: "Remove the transfer lock at your current registrar.", icon: "lock" },
  { title: "Get the auth code", description: "Request the EPP or authorization code for your domain.", icon: "file" },
  { title: "Start the transfer", description: "Enter the domain and code, then confirm the transfer.", icon: "refresh" },
  { title: "Approve and done", description: "Approve the confirmation email and the domain moves over.", icon: "check-circle" },
];

export default function TransferDomainPage() {
  return (
    <>
      <PageHeader
        eyebrow="Domains"
        title="Transfer your domain to Baciid Cloud."
        description="Move an existing domain and manage it alongside your hosting. This is a placeholder page until the transfer flow is connected to our reseller network."
      />

      <Section>
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-surface-muted p-8 shadow-[var(--shadow-soft)] sm:p-10">
          <label htmlFor="transfer-domain" className="kicker">
            Domain to transfer
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              id="transfer-domain"
              type="text"
              placeholder="yourbusiness.com"
              className="h-12 flex-1 rounded-2xl border border-border bg-surface px-4 text-base outline-none transition-all placeholder:text-muted-foreground/70 focus:border-plum-600 focus:ring-4 focus:ring-plum-600/12"
            />
            <Button href="/contact#start" size="lg">
              Start transfer
            </Button>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Transfers are processed through our reseller network and confirmed before any charge.
          </p>
        </div>
      </Section>

      <Section muted>
        <SectionHeading eyebrow="How it works" title="Four simple steps." className="mb-12 max-w-2xl" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 70}>
              <div className="group h-full rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                  <Icon name={s.icon} className="size-5" strokeWidth={1.9} />
                </span>
                <p className="mt-4 font-display text-sm font-bold text-plum-700">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 font-display font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <CtaBand
        eyebrow="Baciid Cloud"
        title="Need a hand with your transfer?"
        description="Our team can help you move your domain smoothly."
        primary={{ label: "Talk to Us", href: "/contact" }}
        secondary={{ label: "Buy a domain", href: "/cloud/domains" }}
      />
    </>
  );
}
