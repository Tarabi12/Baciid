"use server";

import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getCart, writeCart, cartTotalCents, type CartItem } from "@/lib/cart/cart";
import { hostingPackages, vpsPackages, wordpressPackages, domainYearlyPrice } from "@/lib/content/hosting";
import { getPaymentMethod } from "@/lib/content/payments";
import { sendMail, orderPlacedEmail } from "@/lib/email";

const POOLS: Record<string, typeof hostingPackages> = {
  shared: hostingPackages,
  vps: vpsPackages,
  wordpress: wordpressPackages,
};

const POOL_LABEL: Record<string, string> = {
  shared: "Hosting",
  vps: "VPS Hosting",
  wordpress: "WordPress Hosting",
};

export async function addHostingToCartAction(formData: FormData): Promise<void> {
  const pool = String(formData.get("pool") ?? "shared");
  const ref = String(formData.get("ref") ?? "");
  const list = POOLS[pool] ?? hostingPackages;
  const plan = list.find((p) => p.id === ref);
  if (!plan) redirect("/cloud/hosting");

  const items = await getCart();
  items.push({
    id: randomUUID(),
    kind: "HOSTING",
    ref: plan.id,
    label: `${plan.name} ${POOL_LABEL[pool] ?? "Hosting"}`,
    billingCycle: "YEARLY",
    priceCents: plan.priceYearly * 100,
    qty: 1,
  });
  await writeCart(items);
  redirect("/cart");
}

export async function addDomainToCartAction(formData: FormData): Promise<void> {
  const domain = String(formData.get("domain") ?? "").trim().toLowerCase();
  const tld = String(formData.get("tld") ?? "").trim().toLowerCase();
  // Basic shape check; price is derived server-side (never trust the client).
  if (!/^[a-z0-9-]+\.[a-z.]{2,}$/.test(domain) || !tld.startsWith(".")) {
    redirect("/cloud/domains");
  }

  const priceCents = Math.round(domainYearlyPrice(tld) * 100);

  const items = await getCart();
  // Avoid duplicates of the same domain.
  if (!items.some((i) => i.kind === "DOMAIN" && i.ref === domain)) {
    items.push({
      id: randomUUID(),
      kind: "DOMAIN",
      ref: domain,
      label: `${domain} (domain)`,
      billingCycle: "YEARLY",
      priceCents,
      qty: 1,
    });
    await writeCart(items);
  }
  redirect("/cart");
}

export async function removeFromCartAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const items = (await getCart()).filter((i) => i.id !== id);
  await writeCart(items);
  revalidatePath("/cart");
}

export async function clearCartAction(): Promise<void> {
  await writeCart([]);
  revalidatePath("/cart");
}

function genNumber(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 900 + 100)}`;
}

const PAYMENT_METHOD_IDS = ["evc", "edahab", "zaad", "premier"];

export async function placeOrderAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/checkout");

  const method = String(formData.get("method") ?? "");
  if (!PAYMENT_METHOD_IDS.includes(method)) redirect("/checkout?error=method");

  const items = await getCart();
  if (items.length === 0) redirect("/cart");

  const account = await db.customerAccount.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!account) redirect("/portal");

  const subtotal = cartTotalCents(items);

  const order = await db.order.create({
    data: {
      number: genNumber("ORD"),
      accountId: account.id,
      status: "PENDING",
      subtotal,
      tax: 0,
      total: subtotal,
      items: {
        create: items.map((i: CartItem) => ({
          type: i.kind,
          description: i.label,
          reference: i.ref,
          billingCycle: i.billingCycle,
          quantity: i.qty,
          unitPrice: i.priceCents,
          total: i.priceCents * i.qty,
        })),
      },
      invoice: {
        create: {
          number: genNumber("INV"),
          accountId: account.id,
          status: "ISSUED",
          amount: subtotal,
          issuedAt: new Date(),
          dueAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
        },
      },
      // Record the chosen manual payment method as a PENDING payment.
      // Admin approval flips it to SUCCEEDED and provisions the services.
      payments: {
        create: {
          accountId: account.id,
          amount: subtotal,
          currency: "USD",
          status: "PENDING",
          provider: method,
        },
      },
    },
    select: { id: true, number: true, invoice: { select: { id: true } } },
  });

  await writeCart([]);

  if (session.user.email) {
    await sendMail(
      orderPlacedEmail({
        to: session.user.email,
        orderNumber: order.number,
        amount: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(subtotal / 100),
        method: getPaymentMethod(method)?.name ?? "the selected method",
      }),
    );
  }

  redirect(`/portal/invoices/${order.invoice!.id}`);
}
