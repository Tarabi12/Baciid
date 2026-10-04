import type { ReactNode } from "react";
import { PageHeader } from "@/components/dashboard/kit";
import { PathTabs } from "@/components/dashboard/path-tabs";

export default function SecurityLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader title="Security" description="Malware protection and SSL certificates for the websites on your account." />
      <PathTabs
        tabs={[
          { label: "Malware protection", href: "/portal/security" },
          { label: "SSL certificates", href: "/portal/security/ssl" },
        ]}
      />
      {children}
    </>
  );
}
