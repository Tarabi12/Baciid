import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqList } from "@/components/sections/faq-list";
import { getService, serviceFaqs, services } from "@/lib/content/services";
import { breadcrumbs, faqPage, JsonLd, ORG_ID, SITE } from "@/lib/seo";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: `${service.name} in Somalia`,
    description: `${service.summary} Delivered by Baciid Enterprise for businesses in Somalia.`,
    alternates: { canonical: `/services/${slug}` },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const related = service.related
    .map((s) => getService(s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const isCloud = service.slug === "cloud-services";
  const faqs = serviceFaqs(service);
  const url = `${SITE}/services/${service.slug}`;

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "Service",
              "@id": `${url}#service`,
              name: service.name,
              serviceType: service.name,
              description: `${service.summary} ${service.overview}`,
              url,
              provider: { "@id": ORG_ID },
              areaServed: { "@type": "Country", name: "Somalia" },
              audience: service.audience.map((a) => ({ "@type": "BusinessAudience", name: a })),
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: `${service.name} capabilities`,
                itemListElement: service.capabilities.map((c) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: c },
                })),
              },
            },
            breadcrumbs([
              { name: "Solutions", path: "/solutions" },
              { name: service.name, path: `/services/${service.slug}` },
            ]),
            faqPage(faqs),
          ],
        }}
      />
      <PageHeader eyebrow={`Service ${service.index}`} title={service.name} description={service.tagline}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/contact#start" withArrow>
            Get Started
          </Button>
          {isCloud && (
            <Button href="/cloud" variant="outline">
              Explore Cloud
            </Button>
          )}
        </div>
      </PageHeader>

      {/* Overview + capabilities */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div>
              <SectionHeading eyebrow="Overview" title="What this service covers" />
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                {service.overview}
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-2xl border border-border bg-surface-muted p-8">
              <h3 className="font-display text-lg font-semibold">Key capabilities</h3>
              <ul className="mt-5 grid gap-3">
                {service.capabilities.map((cap) => (
                  <li key={cap} className="flex items-start gap-3">
                    <Icon name="check-circle" className="mt-0.5 size-5 shrink-0 text-plum-700" />
                    <span className="text-sm leading-relaxed text-muted-foreground">{cap}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Benefits */}
      <Section muted>
        <SectionHeading eyebrow="Business benefits" title="Why it matters for your business" className="mb-12 max-w-2xl" />
        <div className="grid gap-5 md:grid-cols-3">
          {service.benefits.map((b, i) => (
            <Reveal key={b.title} delay={i * 70}>
              <div className="h-full rounded-2xl border border-border bg-surface p-7 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]">
                <span className="font-display text-3xl font-semibold text-plum-600/40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Who it's for + process */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <div>
              <SectionHeading eyebrow="Who it's for" title="Built for businesses like yours" />
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {service.audience.map((a) => (
                  <li key={a} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0 text-plum-700" />
                    <span className="text-sm leading-relaxed">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div>
              <SectionHeading eyebrow="Process" title="How we deliver" />
              <ol className="mt-6 space-y-4">
                {service.process.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-plum-600/10 font-display text-sm font-semibold text-plum-700">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-display font-semibold">{step.title}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Questions (also FAQPage structured data above) */}
      <Section muted>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Questions"
            title={`${service.name}: common questions`}
            description="Straight answers about what we deliver and how we work."
          />
          <FaqList faqs={faqs} />
        </div>
      </Section>

      {/* Related */}
      {related.length > 0 && (
        <Section>
          <SectionHeading eyebrow="Related solutions" title="Explore what pairs well" className="mb-10 max-w-2xl" />
          <div className="grid gap-5 sm:grid-cols-3">
            {related.map((r, i) => (
              <Reveal key={r.slug} delay={i * 70}>
                <Link
                  href={`/services/${r.slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]"
                >
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white">
                    <Icon name={r.icon} className="size-5" strokeWidth={1.9} />
                  </span>
                  <h3 className="mt-4 font-display font-semibold">{r.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{r.summary}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-plum-700">
                    Learn More
                    <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      <CtaBand />
    </>
  );
}
