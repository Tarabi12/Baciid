/**
 * Manual (offline) payment methods shown at checkout.
 * The numbers below are PLACEHOLDERS — replace `number` with Baciid's real
 * merchant / wallet numbers for each provider. Once an online gateway is added
 * these remain as manual options.
 */
export type PaymentMethod = {
  id: string;
  name: string;
  /** Network / provider hint. */
  hint: string;
  /** Merchant number customers send payment to (placeholder). */
  number: string;
};

// Numbers can be overridden per provider via env (e.g. PAYMENT_EVC_NUMBER)
// without editing code. The values here are the working defaults.
export const paymentMethods: PaymentMethod[] = [
  { id: "evc", name: "EVC Plus", hint: "Hormuud", number: process.env.PAYMENT_EVC_NUMBER || "252617561444" },
  { id: "edahab", name: "eDahab", hint: "Somtel", number: process.env.PAYMENT_EDAHAB_NUMBER || "252627561444" },
  { id: "zaad", name: "ZAAD", hint: "Telesom", number: process.env.PAYMENT_ZAAD_NUMBER || "252637561444" },
  { id: "premier", name: "Premier Wallet", hint: "Premier Bank", number: process.env.PAYMENT_PREMIER_NUMBER || "252647561444" },
];

export function getPaymentMethod(id?: string | null): PaymentMethod | undefined {
  if (!id) return undefined;
  return paymentMethods.find((m) => m.id === id);
}
