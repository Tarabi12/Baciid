import type { Metadata } from "next";
import { PageHeading } from "@/components/dashboard/page-heading";
import { ComingSoon } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = { title: "Catalogue" };

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading title="Catalogue" description="Hosting packages, domains, and TLD pricing." />
      <ComingSoon note="Catalogue management arrives in Admin Phase 2." />
    </div>
  );
}
