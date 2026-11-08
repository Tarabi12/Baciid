import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { LegalContent, type LegalSection } from "@/components/ui/legal-content";

export const metadata: Metadata = {
  alternates: { canonical: "/legal/terms" },
  title: "Terms & Conditions",
  description: `The terms governing use of ${site.domain}.`,
  robots: { index: false, follow: true },
};

const sections: LegalSection[] = [
  {
    heading: "Acceptance of terms",
    body: [
      `By accessing ${site.domain}, you agree to these terms. If you do not agree, please do not use the site.`,
    ],
  },
  {
    heading: "Services",
    body: [
      "Information on this site describes our solutions and services. Final scope, deliverables, timelines, user limits, support, and pricing are confirmed in the applicable quotation, order form, or service agreement.",
    ],
  },
  {
    heading: "Cloud & hosting",
    body: [
      "Domain registration and hosting are delivered in partnership with reseller providers. Availability, pricing, and specifications are confirmed at checkout and are subject to the providers' terms.",
    ],
  },
  {
    heading: "Intellectual property",
    body: [
      `All content on ${site.domain}, unless otherwise stated, is the property of ${site.name} and may not be reproduced without permission.`,
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      "The site is provided on an \"as is\" basis. To the extent permitted by law, we are not liable for indirect or consequential damages arising from use of the site.",
    ],
  },
  {
    heading: "Contact",
    body: [`Questions about these terms can be sent to ${site.email}.`],
  },
];

export default function TermsPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Terms & Conditions" description="Last updated: November 2026." />
      <Section>
        <LegalContent sections={sections} />
      </Section>
    </>
  );
}
