import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { SolutionsGrid } from "@/components/sections/solutions-grid";
import { WhyBaciid } from "@/components/sections/why-baciid";
import { IndustriesGrid } from "@/components/sections/industries";
import { CtaBand } from "@/components/sections/cta-band";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Explore Baciid Enterprise's five solution areas: ERP Solutions, Audit & Accounting, Branding, Web Development, and Cloud Services.",
};

export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Solutions"
        title="One partner. Multiple business needs. Practical solutions."
        description="Complementary solution areas that support a business from its financial core to its digital presence, delivered with clarity and long-term support."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href="/contact#start" withArrow>
            Get Started
          </Button>
          <Button href="/services" variant="outline">
            Service details
          </Button>
        </div>
      </PageHeader>

      <Section>
        <SolutionsGrid />
      </Section>

      <Section muted>
        <WhyBaciid />
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Industries"
          title="Built for the sectors we serve."
          className="mb-12 max-w-2xl"
        />
        <Reveal>
          <IndustriesGrid />
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
