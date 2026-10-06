import type { ReactNode } from "react";
import { PageHeader } from "@/components/dashboard/kit";
import { PathTabs } from "@/components/dashboard/path-tabs";

export default function InfrastructureLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader
        eyebrow="20i reseller"
        title="Infrastructure"
        description="Hosting packages, DNS, email and provisioning on the 20i platform."
      />
      <PathTabs
        tabs={[
          { label: "Overview", href: "/admin/infrastructure" },
          { label: "Packages", href: "/admin/infrastructure/packages" },
          { label: "Provisioning", href: "/admin/infrastructure/provisioning" },
          { label: "Plan mapping", href: "/admin/infrastructure/plans" },
          { label: "Domains", href: "/admin/infrastructure/domains" },
          { label: "Activity", href: "/admin/infrastructure/activity" },
        ]}
      />
      {children}
    </>
  );
}
