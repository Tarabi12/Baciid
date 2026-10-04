/** Customer notification preferences (stored on User.preferences). */
export type Preferences = {
  invoiceReminders: boolean;
  renewalReminders: boolean;
  ticketUpdates: boolean;
  productNews: boolean;
};

export const DEFAULT_PREFERENCES: Preferences = {
  invoiceReminders: true,
  renewalReminders: true,
  ticketUpdates: true,
  productNews: false,
};

export function readPreferences(value: unknown): Preferences {
  const v = (value && typeof value === "object" ? value : {}) as Partial<Preferences>;
  return {
    invoiceReminders: v.invoiceReminders ?? DEFAULT_PREFERENCES.invoiceReminders,
    renewalReminders: v.renewalReminders ?? DEFAULT_PREFERENCES.renewalReminders,
    ticketUpdates: v.ticketUpdates ?? DEFAULT_PREFERENCES.ticketUpdates,
    productNews: v.productNews ?? DEFAULT_PREFERENCES.productNews,
  };
}
