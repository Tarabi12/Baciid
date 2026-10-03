import { cookies } from "next/headers";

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
};

const COOKIE = "baciid_cart";

export async function getCart(): Promise<CartItem[]> {
  try {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

/** Write the cart cookie. Only callable inside a Server Action / Route Handler. */
export async function writeCart(items: CartItem[]): Promise<void> {
  const store = await cookies();
  if (items.length === 0) {
    store.delete(COOKIE);
    return;
  }
  store.set(COOKIE, JSON.stringify(items), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function cartTotalCents(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.priceCents * i.qty, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0);
}
