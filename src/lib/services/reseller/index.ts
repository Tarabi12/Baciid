import { mockProvider } from "./mock-provider";
import { realProvider } from "./real-provider";
import { twentyIProvider } from "./twentyi-provider";
import type { ResellerProvider } from "./types";

export * from "./types";

/**
 * Provider registry. Add real implementations here (e.g. resellerClubProvider)
 * and select them with RESELLER_PROVIDER. Because everything depends on the
 * ResellerProvider interface, swapping a vendor requires no frontend changes.
 */
const providers: Record<string, ResellerProvider> = {
  mock: mockProvider,
  "20i": twentyIProvider,
  twentyi: twentyIProvider,
  // Other vendors use the generic HTTP provider skeleton.
  resellerclub: realProvider,
  enom: realProvider,
  namecheap: realProvider,
  real: realProvider,
};

let cached: ResellerProvider | null = null;

export function getResellerProvider(): ResellerProvider {
  if (cached) return cached;
  const key = (process.env.RESELLER_PROVIDER || "mock").toLowerCase();
  const provider = providers[key] ?? mockProvider;
  if (!providers[key] && process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.warn(
      `[reseller] Unknown RESELLER_PROVIDER "${key}", falling back to mock provider.`,
    );
  }
  cached = provider;
  return provider;
}
