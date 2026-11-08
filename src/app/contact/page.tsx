import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/ui/page-header";
import { Section, Reveal } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact",
  description:
    "Get in touch with Baciid Enterprise. Tell us about your business needs and let's work together.",
};

const details = [
  { icon: "mail", label: "Email", value: site.email, href: `mailto:${site.email}` },
  { icon: "globe", label: "Website", value: site.domain, href: `https://${site.domain}` },
  { icon: "pin", label: "Location", value: site.location },
] as const;

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let's work together."
        description="Whether you need systems, financial services, a brand, a website, or reliable cloud infrastructure, we're one partner for it all. Tell us what you're working on."
      />

      <Section id="start">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* Details */}
          <Reveal>
            <div className="flex flex-col gap-8">
              <div>
                <h2 className="font-display text-xl font-semibold">{site.name}</h2>
                <p className="mt-2 max-w-sm leading-relaxed text-muted-foreground">
                  {site.tagline}
                </p>
              </div>

              <ul className="space-y-4">
                {details.map((d) => (
                  <li key={d.label}>
                    <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4">
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700">
                        <Icon name={d.icon} className="size-5" />
                      </span>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                          {d.label}
                        </p>
                        {"href" in d && d.href ? (
                          <a href={d.href} className="font-medium hover:text-plum-700">
                            {d.value}
                          </a>
                        ) : (
                          <p className="font-medium">{d.value}</p>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div id="careers" className="scroll-mt-24 rounded-2xl border border-border bg-surface-muted p-6">
                <div className="flex items-center gap-3">
                  <Icon name="briefcase" className="size-5 text-plum-700" />
                  <h3 className="font-display font-semibold">Careers</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Interested in joining Baciid Enterprise? We're always glad to hear from
                  talented people. Send your details to{" "}
                  <a href={`mailto:${site.email}`} className="font-medium text-plum-700 hover:underline">
                    {site.email}
                  </a>
                  .
                </p>
              </div>
            </div>
          </Reveal>

          {/* Form */}
          <Reveal delay={100}>
            <div className="rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-8">
              <ContactForm />
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
