import type { Metadata } from "next";
import { auth } from "@/auth";
import { emailConfig } from "@/lib/email";
import { getResellerProvider } from "@/lib/services/reseller";
import { DetailList, Notice, PageHeader, Panel } from "@/components/dashboard/kit";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TestEmailForm } from "@/components/admin/test-email-form";
import { PosthogForm } from "@/components/admin/posthog-form";
import { getCmsValue } from "@/lib/cms";
import { r2Config } from "@/lib/r2";

export const metadata: Metadata = { title: "Integrations" };
export const dynamic = "force-dynamic";

export default async function IntegrationsPage() {
  const session = await auth();
  const email = emailConfig();
  const reseller = getResellerProvider();
  const resellerKey = Boolean(process.env.TWENTYI_API_KEY || process.env.RESELLER_API_KEY || process.env.TWENTYI_BEARER_TOKEN);

  const r2 = r2Config();
  const emailReady = email.provider === "resend" && email.hasResendKey;
  const [posthogKey, posthogRegion] = await Promise.all([
    getCmsValue("analytics.posthog.key"),
    getCmsValue("analytics.posthog.region"),
  ]);
  const analyticsOn = Boolean(posthogKey?.trim());
  const fromDomain = email.from.match(/@([^>\s]+)/)?.[1] ?? "";

  return (
    <>
      <PageHeader title="Integrations" description="Status of the external services the platform depends on. Secrets are never shown here." />

      <div className="space-y-6">
        <Panel
          title="Transactional email"
          description="Order, payment, ticket and password emails."
          actions={<StatusBadge status={emailReady ? "active" : "pending"} label={emailReady ? "Sending" : "Not sending"} />}
        >
          <DetailList
            columns={3}
            items={[
              {
                label: "Provider",
                value: (
                  <span className="font-mono text-[13px]">
                    {email.provider}
                    <span className="ml-1.5 font-sans text-[12px] text-muted-foreground">{email.providerSource === "default" ? "(automatic)" : "(EMAIL_PROVIDER)"}</span>
                  </span>
                ),
              },
              { label: "RESEND_API_KEY", value: email.hasResendKey ? "Set" : "Missing" },
              { label: "From address", value: <span className="font-mono text-[13px]">{email.from}</span> },
            ]}
          />

          {!emailReady && (
            <div className="mt-5">
              <Notice tone="warning" title="Emails are only being logged">
                {email.hasResendKey ? (
                  <>
                    <code className="font-mono text-[12px]">EMAIL_PROVIDER</code> is set to &quot;{email.provider}&quot;. Remove that line from{" "}
                    <code className="font-mono text-[12px]">.env</code> (or set it to &quot;resend&quot;), then run{" "}
                    <code className="font-mono text-[12px]">pm2 restart baciid --update-env</code>.
                  </>
                ) : (
                  <>
                    This server has no <code className="font-mono text-[12px]">RESEND_API_KEY</code>. Add it to{" "}
                    <code className="font-mono text-[12px]">/var/www/baciid/.env</code> on the VPS, then run{" "}
                    <code className="font-mono text-[12px]">pm2 restart baciid --update-env</code>.
                  </>
                )}
              </Notice>
            </div>
          )}
          {emailReady && fromDomain && fromDomain !== "send.baciid.com" && (
            <div className="mt-5">
              <Notice tone="warning" title={`Sender domain is ${fromDomain}`}>
                Resend only sends from verified domains. The verified domain is send.baciid.com — set EMAIL_FROM to an address on it.
              </Notice>
            </div>
          )}

          <div className="mt-5 border-t border-border pt-5">
            <p className="mb-2 text-[13px] font-medium text-foreground">Send a test</p>
            <TestEmailForm defaultTo={session?.user?.email ?? ""} />
          </div>
        </Panel>

        <Panel
          title="Domain & hosting reseller"
          description="Domain availability, DNS and (later) provisioning."
          actions={<StatusBadge status={reseller.name === "mock" ? "pending" : "active"} label={reseller.name === "mock" ? "Mock data" : "Connected"} />}
        >
          <DetailList
            columns={3}
            items={[
              { label: "RESELLER_PROVIDER", value: <span className="font-mono text-[13px]">{process.env.RESELLER_PROVIDER || "mock"}</span> },
              { label: "Active provider", value: reseller.name },
              { label: "API key", value: resellerKey ? "Set" : "Missing" },
            ]}
          />
        </Panel>

        <Panel
          title="Analytics (PostHog)"
          description="Page views, clicks and session replays on the website and client area. Form inputs are masked."
          actions={<StatusBadge status={analyticsOn ? "active" : "pending"} label={analyticsOn ? "Tracking" : "Off"} />}
        >
          <PosthogForm defaultKey={posthogKey ?? ""} defaultRegion={posthogRegion ?? "us"} />
          <p className="mt-3 text-[13px] text-muted-foreground">
            Find the key in PostHog under Settings → Project → Project API key (it starts with phc_ and is safe to
            share). Pick the region your PostHog account is in. Leave the key empty to turn tracking off.
          </p>
        </Panel>

        <Panel
          title="Image storage (Cloudflare R2)"
          description="Where images uploaded in the Blog editor are kept."
          actions={<StatusBadge status={r2.ready ? "active" : "pending"} label={r2.ready ? "R2 connected" : "Using database"} />}
        >
          <DetailList
            columns={3}
            items={[
              { label: "R2_BUCKET", value: r2.bucket ? <span className="font-mono text-[13px]">{r2.bucket}</span> : "Missing" },
              { label: "R2_PUBLIC_URL", value: r2.publicUrl ? <span className="font-mono text-[13px]">{r2.publicUrl}</span> : "Missing" },
              {
                label: "Access keys",
                value: r2.accountId && r2.accessKeyId && r2.secretAccessKey ? "Set" : "Missing",
              },
            ]}
          />
          {!r2.ready && (
            <div className="mt-5">
              <Notice tone="warning" title="Uploads are stored in the database">
                Add <code className="font-mono text-[12px]">R2_ACCOUNT_ID</code>, <code className="font-mono text-[12px]">R2_ACCESS_KEY_ID</code>,{" "}
                <code className="font-mono text-[12px]">R2_SECRET_ACCESS_KEY</code>, <code className="font-mono text-[12px]">R2_BUCKET</code> and{" "}
                <code className="font-mono text-[12px]">R2_PUBLIC_URL</code> to <code className="font-mono text-[12px]">/var/www/baciid/.env</code>, then run{" "}
                <code className="font-mono text-[12px]">pm2 restart baciid --update-env</code>.
              </Notice>
            </div>
          )}
        </Panel>

        <Panel title="Payments" description="Mobile money is confirmed manually from Orders.">
          <p className="text-sm text-muted-foreground">No online gateway is connected. Customers pay by EVC Plus, eDahab, ZAAD or Premier Wallet and submit the transaction reference on their invoice.</p>
        </Panel>
      </div>
    </>
  );
}
