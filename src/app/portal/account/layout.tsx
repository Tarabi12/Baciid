import type { ReactNode } from "react";
import { PageHeader } from "@/components/dashboard/kit";
import { PathTabs } from "@/components/dashboard/path-tabs";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PageHeader title="Account" description="Your profile, sign-in security and how we contact you." />
      <PathTabs
        tabs={[
          { label: "Profile", href: "/portal/account" },
          { label: "Security", href: "/portal/account/security" },
          { label: "Preferences", href: "/portal/account/preferences" },
        ]}
      />
      {children}
    </>
  );
}
