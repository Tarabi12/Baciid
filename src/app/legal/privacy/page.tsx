import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { LegalContent, type LegalSection } from "@/components/ui/legal-content";

export const metadata: Metadata = {
  alternates: { canonical: "/legal/privacy" },
  title: "Privacy Policy",
  description: `How ${site.name} handles personal information.`,
  robots: { index: false, follow: true },
};

const sections: LegalSection[] = [
  {
    heading: "Overview",
    body: [
      `${site.name} ("we", "us") is committed to protecting the privacy of visitors and customers. This policy explains, in general terms, how we handle personal information collected through ${site.domain}.`,
    ],
  },
  {
    heading: "Information we collect",
    body: [
      "We may collect information you provide directly, such as your name, company, email, phone number, and message, when you contact us or request our services, and standard technical information collected automatically to operate and secure the site.",
    ],
  },
  {
    heading: "How we use information",
    body: [
      "We use information to respond to inquiries, provide and improve our services, manage cloud and hosting orders, and communicate with you about your requests.",
    ],
  },
  {
    heading: "Analytics and cookies",
    body: [
      "We use PostHog, a product analytics service, to understand how visitors use our website and client area: which pages are viewed, how people navigate, and where they run into problems. PostHog stores a cookie in your browser to recognize repeat visits and may record anonymized session replays. Text typed into forms is masked and never recorded. We use this information only to improve our website and services.",
      "Analytics cookies and session replays are only used if you accept them in our cookie banner. You can change your choice at any time from the \"Cookie settings\" link at the bottom of every page.",
    ],
  },
  {
    heading: "Sharing",
    body: [
      "We do not sell personal information. We may share limited information with service providers (for example, domain and hosting reseller partners) strictly to deliver the services you request.",
    ],
  },
  {
    heading: "Your choices",
    body: [
      `You may request access to or correction of your information by contacting us at ${site.email}.`,
    ],
  },
  {
    heading: "Contact",
    body: [`For any privacy questions, contact ${site.email}.`],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Privacy Policy" description="Last updated: November 2026." />
      <Section>
        <LegalContent sections={sections} />
      </Section>
    </>
  );
}
