export const DEPOSIT_PRESETS_GBP = [10, 25, 50, 100] as const;

export const DEFAULT_DEPOSIT_GBP = 25;

/** Public labels shown on Pay Now UI (not secrets). */
export const PAYMENT_ACCOUNTS = {
  stripe: {
    id: "stripe" as const,
    name: "Stripe",
    label: process.env.NEXT_PUBLIC_STRIPE_ACCOUNT_LABEL || "Toy Bloom · Stripe",
    blurb: "Card checkout on Stripe’s official secure page.",
  },
};

/** Live Toy Bloom Payment Link (acct_1UReoL1hBb7OocMn). Unused leftover; checkout and Pay Now do not call this. */
const LIVE_STRIPE_PAYMENT_LINK = "https://buy.stripe.com/14AcMXaxigANeuIbtSb7y00";

/** Toy Bloom dashboard (Cloudflare Worker) that creates the Stripe Checkout Sessions. Moving the dashboard = change this one line. */
export const TOYBLOOM_DASHBOARD_URL = "https://toybloom-dashboard.ika-perfumes.workers.dev";

export const TOYBLOOM_PAY_API = `${TOYBLOOM_DASHBOARD_URL}/api/s/toybloom/pay`;

export type PayItem = { id?: string; slug: string; quantity: number };

export type PayCheckoutRequest = {
  kind: "checkout";
  items: PayItem[];
  delivery: string;
  country?: string;
  postcode?: string;
  email?: string;
  /** Optional gift note from checkout. Empty is omitted. */
  giftNote?: string;
};

export type PayDepositRequest = {
  kind: "deposit";
  amountGbp: number;
  reason: string;
  note?: string;
  email?: string;
};

export type PaySuccess = {
  url: string;
  amountGbp: number;
  amountTotal: number;
  currency: string;
};

function isStripeCheckoutUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

/** Compare the on-page total in pounds with Stripe's amount_total in pence. */
export function totalsMatch(pageGbp: number, amountTotalPence: number): boolean {
  return Math.round(pageGbp * 100) === Math.round(amountTotalPence);
}

/**
 * Start a locked Stripe Checkout Session via the Toy Bloom dashboard.
 * Does not fall back to a Payment Link. Throws a user-facing Error on failure.
 */
export async function startToyBloomPay(
  body: PayCheckoutRequest | PayDepositRequest,
): Promise<PaySuccess> {
  let res: Response;
  try {
    res = await fetch(TOYBLOOM_PAY_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("We could not start checkout. Please check your connection and try again.");
  }

  let json: {
    url?: string;
    amountGbp?: number;
    amountTotal?: number;
    currency?: string;
    error?: string;
  } = {};
  try {
    json = (await res.json()) as typeof json;
  } catch {
    throw new Error("Checkout could not be started. Please try again.");
  }

  if (!res.ok || !json.url) {
    throw new Error(json.error || "Checkout could not be started. Please try again.");
  }
  if (!isStripeCheckoutUrl(json.url)) {
    throw new Error("Checkout could not be started. Please try again.");
  }

  const amountGbp = Number(json.amountGbp);
  const amountTotal = Number(json.amountTotal);
  if (!Number.isFinite(amountGbp) || !Number.isFinite(amountTotal) || amountTotal < 100) {
    throw new Error("Checkout could not be started. Please try again.");
  }

  return {
    url: json.url,
    amountGbp,
    amountTotal,
    currency: json.currency || "gbp",
  };
}
