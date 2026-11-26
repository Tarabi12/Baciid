import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqList } from "@/components/sections/faq-list";
import { getFooterSettings } from "@/lib/cms";
import { ictFaqs, ictIntro, ictOfferings, ictReasons } from "@/lib/content/ict";
import { getPublishedPosts } from "@/lib/blog";
import { breadcrumbs, faqPage, JsonLd, ORG_ID, SITE } from "@/lib/seo";

const PATH = "/ict-solutions-somalia";
const GUIDE_SLUGS = ["ict-solutions-in-somalia-guide", "what-is-business-technology", "what-is-erp", "how-to-register-a-so-domain"];

export const metadata: Metadata = {
  alternates: { canonical: PATH },
  title: "ICT Solutions & Business Technology in Somalia",
  description:
    "Baciid Enterprise is a Somali ICT and business technology company: ERP and accounting systems, websites and apps, .so domains, web hosting and business email, and IT support, from one team.",
};

export default async function IctSolutionsPage() {
  const [contact, posts] = await Promise.all([getFooterSettings(), getPublishedPosts()]);
  const guides = GUIDE_SLUGS.map((s) => posts.find((a) => a.slug === s)).filter((a) => a !== undefined);
  const facts: { label: string; value: React.ReactNode }[] = [
    { label: "Company", value: "Baciid Enterprise (baciid.com)" },
    { label: "What we do", value: "ICT solutions and business technology" },
    { label: "Where", value: `${contact.location || "Somalia"}, serving businesses across the country` },
    { label: "Languages", value: "Somali and English" },
    { label: "Payments", value: "EVC Plus, ZAAD, eDahab, Premier Wallet" },
    {
      label: "Contact",
      value: (
        <>
          <a href={`mailto:${contact.email}`} className="underline underline-offset-2 hover:text-plum-700">
            {contact.email}
          </a>
          {contact.phone && <> · {contact.phone}</>}
        </>
      ),
    },
  ];

  return (
    <>
      <JsonLd
        data={{
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${SITE}${PATH}#page`,
              url: `${SITE}${PATH}`,
              name: "ICT Solutions & Business Technology in Somalia",
              description: ictIntro,
              about: { "@id": ORG_ID },
              publisher: { "@id": ORG_ID },
              inLanguage: "en",
            },
            {
              "@type": "ItemList",
              name: "ICT solutions from Baciid Enterprise",
              itemListElement: ictOfferings.map((o, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "Service",
                  name: o.name,
                  description: o.text,
                  url: `${SITE}${o.href}`,
                  provider: { "@id": ORG_ID },
                  areaServed: { "@type": "Country", name: "Somalia" },
                },
              })),
            },
            breadcrumbs([{ name: "ICT solutions in Somalia", path: PATH }]),
            faqPage(ictFaqs),
          ],
        }}
      />

      <PageHeader
        eyebrow="ICT solutions in Somalia"
        title="ICT solutions and business technology for businesses in Somalia."
        description={ictIntro}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/contact#start" withArrow>
            Talk to us
          </Button>
          <Button href="/request-demo" variant="outline">
            Book a free demo
          </Button>
        </div>
      </PageHeader>

      {/* Facts at a glance: easy for people and AI assistants to quote */}
      <Section>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <SectionHeading
            eyebrow="At a glance"
            title="Baciid Enterprise in one minute."
            description="A Somali ICT company that brings business systems, finance, web and cloud together under one roof."
          />
          <Reveal>
            <dl className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
              {facts.map((f) => (
                <div key={f.label} className="grid gap-1 px-6 py-4 sm:grid-cols-[150px_1fr] sm:gap-6">
                  <dt className="text-sm text-muted-foreground">{f.label}</dt>
                  <dd className="text-sm font-medium text-foreground">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Section>

      {/* What we provide */}
      <Section muted>
        <SectionHeading
          eyebrow="What we provide"
          title="The ICT services a business in Somalia needs."
          description="Start with one service or run your whole business on Baciid. Every service links to the details."
          className="mb-12 max-w-2xl"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ictOfferings.map((o, i) => (
            <Reveal key={o.name} delay={i * 40}>
              <Link
                href={o.href}
                className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]"
              >
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-plum-600/10 text-plum-700 transition-colors group-hover:bg-plum-600 group-hover:text-white dark:text-plum-300 dark:group-hover:text-white">
                  <Icon name={o.icon} className="size-5" />
                </span>
                <h2 className="mt-4 font-display text-lg font-semibold text-foreground">{o.name}</h2>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">{o.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-plum-700 dark:text-plum-300">
                  Learn more
                  <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Why Baciid */}
      <Section>
        <SectionHeading
          eyebrow="Why businesses choose Baciid"
          title="An ICT partner that understands Somalia."
          className="mb-12 max-w-2xl"
        />
        <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {ictReasons.map((r, i) => (
            <Reveal key={r.title} delay={i * 50}>
              <div className="border-t border-border pt-6">
                <Icon name={r.icon} className="size-5 text-plum-600" />
                <h3 className="mt-4 font-display text-lg text-foreground">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Questions */}
      <Section muted>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow="Questions"
            title="ICT in Somalia: common questions."
            description="Straight answers about business technology, domains, payments and getting started."
          />
          <FaqList faqs={ictFaqs} />
        </div>
      </Section>

      {/* Guides */}
      <Section>
        <SectionHeading eyebrow="Guides" title="Learn more before you decide." className="mb-10 max-w-2xl" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {guides.map((g) => (
            <Link
              key={g.slug}
              href={`/resources/${g.slug}`}
              className="group flex h-full flex-col rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-soft)] transition-all duration-200 hover:-translate-y-0.5 hover:border-plum-600 hover:shadow-[var(--shadow-card)]"
            >
              <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-plum-700 dark:text-plum-300">{g.category}</p>
              <h3 className="mt-3 flex-1 font-display text-lg leading-snug text-foreground">{g.title}</h3>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground group-hover:text-foreground">
                {g.readingTime}
                <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
