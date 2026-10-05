import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const sub = token
    ? await db.newsletterSubscriber.findUnique({ where: { token }, select: { id: true, email: true, subscribed: true } })
    : null;

  if (sub?.subscribed) {
    await db.newsletterSubscriber.update({ where: { id: sub.id }, data: { subscribed: false, unsubscribedAt: new Date() } });
  }

  return (
    <Container className="py-24">
      <div className="mx-auto max-w-md text-center">
        <h1 className="font-display text-3xl text-foreground">{sub ? "You've been unsubscribed" : "Link not recognised"}</h1>
        <p className="mt-3 text-muted-foreground">
          {sub
            ? `${sub.email} won't receive any more newsletter emails from us. Emails about your account and orders are not affected.`
            : "This unsubscribe link is invalid or has expired. If you keep receiving emails, contact us and we'll remove you."}
        </p>
        <Link href="/" className="mt-8 inline-block text-sm font-medium text-plum-600 hover:underline">
          Back to baciid.com
        </Link>
      </div>
    </Container>
  );
}
