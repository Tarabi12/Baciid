import { Mail, Globe, MapPin } from "lucide-react";
import { site } from "@/lib/site";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

export function CtaBand({
  eyebrow = "Let's work together",
  title = "One partner for your technology, finance, and digital presence.",
  description = "Tell us what your business needs. We'll help you organize operations, strengthen finances, and build for growth.",
  primary = { label: "Get Started", href: "/contact#start" },
  secondary = { label: "Talk to Us", href: "/contact" },
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  const contacts = [
    { icon: Mail, label: site.email, href: `mailto:${site.email}` },
    { icon: Globe, label: site.domain, href: `https://${site.domain}` },
    { icon: MapPin, label: site.location },
  ];

  return (
    <section className="group relative overflow-hidden bg-plum-800 py-24 text-white sm:py-28">
      <div
        className="cta-dots pointer-events-none absolute inset-0 motion-safe:group-hover:animate-[ctaDrift_6s_linear_infinite]"
        aria-hidden
      />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="kicker !text-white/70">{eyebrow}</span>
            <h2 className="mt-5 max-w-2xl text-balance text-4xl leading-[1.05] sm:text-5xl">
              {title}
            </h2>
            <p className="mt-6 max-w-xl text-pretty leading-relaxed text-white/75">
              {description}
            </p>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {contacts.map((c) => {
                const inner = (
                  <span className="inline-flex items-center gap-2 text-sm text-white/85">
                    <c.icon className="size-4 text-white/60" />
                    {c.label}
                  </span>
                );
                return (
                  <li key={c.label}>
                    {c.href ? (
                      <a href={c.href} className="transition-colors hover:text-white">
                        {inner}
                      </a>
                    ) : (
                      inner
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="lg:col-span-5 lg:w-full lg:max-w-sm lg:justify-self-end">
            <p className="font-display text-lg text-white">Ready when you are.</p>
            <p className="mt-1 text-sm text-white/65">
              Tell us about your project and we&apos;ll get back to you.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <Button
                href={primary.href}
                size="lg"
                withArrow
                className="w-full bg-white text-plum-700 transition-transform hover:-translate-y-0.5 hover:bg-plum-50 hover:text-plum-800"
              >
                {primary.label}
              </Button>
              <Button
                href={secondary.href}
                size="lg"
                variant="outline"
                className="w-full border-white/35 text-white transition-transform hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-plum-800"
              >
                {secondary.label}
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
