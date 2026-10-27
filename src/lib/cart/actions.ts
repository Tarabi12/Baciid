"use server";

import { portalHref } from "@/lib/hosts";
import { randomUUID } from "crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { getCart, writeCart, cartTotalCents, repriceCart, DOMAIN_RE, type CartItem } from "@/lib/cart/cart";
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
  const id = randomUUID();
  // If a new domain is already in the cart and not yet used by other hosting, use it.
  const freeDomain = items.find((d) => d.kind === "DOMAIN" && !items.some((h) => h.kind === "HOSTING" && h.domain === d.ref))?.ref;
  items.push({
    id,
    kind: "HOSTING",
    ref: plan.id,
    label: `${plan.name} ${POOL_LABEL[pool] ?? "Hosting"}`,
    billingCycle: "YEARLY",
    priceCents: plan.priceYearly * 100,
    qty: 1,
    ...(freeDomain ? { domain: freeDomain } : {}),
  });
  await writeCart(items);
  // Every hosting plan needs a domain: ask for it straight away.
  redirect(freeDomain ? "/cart" : `/cart/domain?item=${id}`);
}

/** Use a domain the customer already owns for a hosting line in the cart. */
export async function setHostingDomainAction(formData: FormData): Promise<void> {
  const itemId = String(formData.get("item") ?? "");
  const domain = String(formData.get("domain") ?? "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "");
  if (!DOMAIN_RE.test(domain)) redirect(`/cart/domain?item=${itemId}&error=invalid`);

  const items = await getCart();
  const line = items.find((i) => i.id === itemId && i.kind === "HOSTING");
  if (!line) redirect("/cart");
  // "I already own it" must be true: a domain nobody has registered would never go live.
  // Domains being bought in this cart are fine.
  const inCart = items.some((i) => i.kind === "DOMAIN" && i.ref === domain);
  if (!inCart && (await domainAvailability(domain)) === "available") {
    redirect(`/cart/domain?item=${itemId}&error=unregistered&domain=${encodeURIComponent(domain)}`);
  }
  line.domain = domain;
  await writeCart(items);
  redirect("/cart");
}

/** Live availability for one domain at the registrar. "error" when it can't be checked. */
async function domainAvailability(domain: string): Promise<"available" | "unavailable" | "premium" | "error"> {
  try {
    const tld = domain.slice(domain.indexOf("."));
    const result = await searchDomains(domain, [tld], { strict: true });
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
  // Attach to the hosting line this domain was chosen for (or the first one still without a domain).
  const forItem = String(formData.get("forItem") ?? "");
  const hosting = items.find((i) => i.kind === "HOSTING" && (forItem ? i.id === forItem : !i.domain));
  if (hosting) hosting.domain = domain;
  // Avoid duplicates of the same domain.
  if (items.some((i) => i.kind === "DOMAIN" && i.ref === domain)) {
    await writeCart(items);
  } else {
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
  const missing = items.find((i) => i.kind === "HOSTING" && !i.domain);
  if (missing) redirect(`/cart/domain?item=${missing.id}`);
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
          domain: i.kind === "HOSTING" ? (i.domain ?? null) : null,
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
