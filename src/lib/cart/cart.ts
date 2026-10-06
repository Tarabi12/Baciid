import { cookies } from "next/headers";
import { sharedCookieDomain } from "@/lib/hosts";
import { hostingPackages, vpsPackages, wordpressPackages, domainYearlyPrice } from "@/lib/content/hosting";

export type CartItemKind = "HOSTING" | "DOMAIN";

export type CartItem = {
  id: string;
  kind: CartItemKind;
  /** Package id (hosting) or domain name (domain). */
  ref: string;
  label: string;
  billingCycle: "YEARLY" | "MONTHLY";
  /** Price in minor units (cents). */
  priceCents: number;
  qty: number;
  /** Hosting only: the domain the website will use. */
  domain?: string;
};

export const DOMAIN_RE = /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;

const COOKIE = "baciid_cart";

export async function getCart(): Promise<CartItem[]> {
  try {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Always show catalogue prices, whatever the cookie says.
    return Array.isArray(parsed) ? repriceCart(parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

/** Write the cart cookie. Only callable inside a Server Action / Route Handler. */
export async function writeCart(items: CartItem[]): Promise<void> {
  const store = await cookies();
  // Shared across baciid.com and its subdomains in production, so the cart
  // follows the customer from the website to the client area and back.
  const domain = sharedCookieDomain();
  if (items.length === 0) {
    store.set(COOKIE, "", { path: "/", maxAge: 0, ...(domain ? { domain } : {}) });
    return;
  }
  store.set(COOKIE, JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    ...(domain ? { domain, secure: true } : {}),
  });
}

const ALL_PLANS = [...hostingPackages, ...vpsPackages, ...wordpressPackages];

/**
 * The authoritative price for a cart line, from the catalogue — never from the
 * cookie, which the customer can edit. Returns null for unknown items.
 */
export function catalogPriceCents(item: Pick<CartItem, "kind" | "ref">): number | null {
  if (item.kind === "HOSTING") {
    const plan = ALL_PLANS.find((p) => p.id === item.ref);
    return plan ? plan.priceYearly * 100 : null;
  }
  const domain = item.ref.toLowerCase();
  const dot = domain.indexOf(".");
  if (!/^[a-z0-9-]+\.[a-z.]{2,}$/.test(domain) || dot < 1) return null;
  return Math.round(domainYearlyPrice(domain.slice(dot)) * 100);
}

/** Cart lines re-priced from the catalogue; unknown lines are dropped. Quantity is always 1. */
export function repriceCart(items: CartItem[]): CartItem[] {
  return items.flatMap((i) => {
    const price = catalogPriceCents(i);
    return price == null ? [] : [{ ...i, priceCents: price, qty: 1, billingCycle: "YEARLY" as const }];
  });
}

export function cartTotalCents(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0);
}
