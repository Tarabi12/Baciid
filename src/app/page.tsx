import { Section, SectionHeading, Reveal } from "@/components/ui/section";
import { Hero } from "@/components/home/hero";
import { SolutionsGrid } from "@/components/sections/solutions-grid";
import { HostingPackages } from "@/components/cloud/hosting-packages";
import { TimesheetShowcase } from "@/components/home/timesheet-showcase";
import { BusinessCycleInteractive } from "@/components/home/business-cycle-interactive";
import { CtaBand } from "@/components/sections/cta-band";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";
import { getCms } from "@/lib/cms";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: { absolute: "Baciid Enterprise | ICT Solutions & Business Technology in Somalia" },
  description:
    "Baciid Enterprise is a Somali ICT and business technology company: ERP and accounting systems, TimeSheet Accountant, websites, .so domains, web hosting and business email, all from one team.",
};

export default async function HomePage() {
  const heroSubtitle = await getCms("home.hero.subtitle");

  return (
    <>
      {/* 1 — Hero */}
      <Hero subtitle={heroSubtitle} />

      {/* 2 — Products & Services */}
      <Section id="solutions">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="Products & Services"
              title="Everything in one place."
              description={
                <>
                  Complementary areas that support a business from its financial core to its digital presence. See all our{" "}
                  <Link href="/ict-solutions-somalia" className="font-medium text-foreground underline underline-offset-4 hover:text-plum-700">
                    ICT solutions in Somalia
                  </Link>
                  .
                </>
              }
              className="max-w-2xl"
            />
            <Button href="/solutions" variant="ghost" withArrow className="shrink-0">
              View all solutions
            </Button>
          </div>
        </Reveal>
        <div className="mt-12">
          <SolutionsGrid limit={3} />
        </div>

        <div className="mt-20 border-t border-border pt-16">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <SectionHeading
                eyebrow="Baciid Cloud"
                title="Domains and hosting for your online presence."
                description="Search a domain, choose a hosting plan, and manage renewals from one account."
                className="max-w-2xl"
              />
              <Button href="/cloud" variant="outline" withArrow className="shrink-0">
                Explore Baciid Cloud
              </Button>
            </div>
          </Reveal>
          <div className="mt-12">
            <HostingPackages showComparison={false} />
          </div>
        </div>
      </Section>

      {/* 3 — TimeSheet Accountant (detailed) */}
      <TimesheetShowcase />

      {/* 4 — Business cycle */}
      <BusinessCycleInteractive />

      {/* 5 — CTA */}
      <CtaBand />
    </>
  );
}
