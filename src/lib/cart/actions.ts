"use server";

import { portalHref } from "@/lib/hosts";
import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getCart, writeCart, cartTotalCents, repriceCart, type CartItem } from "@/lib/cart/cart";
import { searchDomains } from "@/lib/services/domains";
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

/** Live availability for one domain at the registrar. "error" when it can't be checked. */
async function domainAvailability(domain: string): Promise<"available" | "unavailable" | "premium" | "error"> {
  try {
    const tld = domain.slice(domain.indexOf("."));
    const result = await searchDomains(domain, [tld]);
    const match = [result.exact, ...result.suggestions].find((r) => r?.domain === domain);
    return match ? match.status : "error";
  } catch {
    return "error";
  }
}

const cartNotice = (notice: string, domain: string) => `/cart?notice=${notice}&domain=${encodeURIComponent(domain)}`;

export async function addDomainToCartAction(formData: FormData): Promise<void> {
  const domain = String(formData.get("domain") ?? "").trim().toLowerCase();
  const tld = String(formData.get("tld") ?? "").trim().toLowerCase();
  // Basic shape check; price is derived server-side (never trust the client).
  if (!/^[a-z0-9-]+\.[a-z.]{2,}$/.test(domain) || !tld.startsWith(".")) {
    redirect("/cloud/domains");
  }

  // Re-check with the registrar: never trust the availability shown in the browser.
  const status = await domainAvailability(domain);
  if (status === "unavailable") redirect(cartNotice("taken", domain));
  if (status === "premium") redirect(cartNotice("premium", domain));
  if (status === "error") redirect(cartNotice("check", domain));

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

  // Prices come from the catalogue (getCart re-prices); domains are re-checked
  // with the registrar so we never sell a name that was registered meanwhile.
  const items = repriceCart(await getCart());
  if (items.length === 0) redirect("/cart");
  for (const item of items.filter((i) => i.kind === "DOMAIN")) {
    const status = await domainAvailability(item.ref);
    if (status !== "available") {
      if (status === "unavailable" || status === "premium") await writeCart(items.filter((i) => i.id !== item.id));
      redirect(cartNotice(status === "unavailable" ? "taken" : status === "premium" ? "premium" : "check", item.ref));
    }
  }

  const account = await db.customerAccount.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });
  if (!account) redirect(portalHref("/"));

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

  redirect(portalHref(`/invoices/${order.invoice!.id}`));
}
