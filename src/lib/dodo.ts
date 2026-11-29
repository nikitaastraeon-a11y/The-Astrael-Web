/**
 * DODO PAYMENTS INTEGRATION HELPER
 * 
 * Supports hosted product checkout links for the 3 Astraeon Membership Tiers:
 * 1. Monthly Astrology ($8.39/mo founding rate)
 * 2. Personal Weekly ($17.49/mo founding rate)
 * 3. Personal Astrologer ($27.99/mo founding rate)
 */

export interface DodoTierConfig {
  id: string;
  name: string;
  priceUsd: string;
  priceInr: string;
  defaultCheckoutUrl: string;
}

export const DODO_TIERS: Record<string, DodoTierConfig> = {
  monthly: {
    id: "monthly",
    name: "Monthly Astrology",
    priceUsd: "$8.39/mo",
    priceInr: "₹699/mo",
    // Replace with your live Dodo Payments product link from dashboard
    defaultCheckoutUrl: "https://checkout.dodopayments.com/buy/pdt_astraeon_monthly",
  },
  weekly: {
    id: "weekly",
    name: "Personal Weekly",
    priceUsd: "$17.49/mo",
    priceInr: "₹1,449/mo",
    defaultCheckoutUrl: "https://checkout.dodopayments.com/buy/pdt_astraeon_weekly",
  },
  astrologer: {
    id: "astrologer",
    name: "Personal Astrologer",
    priceUsd: "$27.99/mo",
    priceInr: "₹2,299/mo",
    defaultCheckoutUrl: "https://checkout.dodopayments.com/buy/pdt_astraeon_astrologer",
  },
};

/**
 * Get active Dodo Checkout URL for a tier (with localStorage overrides for live dashboard tuning)
 */
export function getDodoCheckoutUrl(tierId: string, customer?: { email?: string; name?: string }): string {
  const customLinks = JSON.parse(localStorage.getItem("astraeon_dodo_links") || "{}");
  const baseUrl = customLinks[tierId] || DODO_TIERS[tierId]?.defaultCheckoutUrl || DODO_TIERS.weekly.defaultCheckoutUrl;

  try {
    const url = new URL(baseUrl);
    if (customer?.email) url.searchParams.set("email", customer.email.trim().toLowerCase());
    if (customer?.name) url.searchParams.set("name", customer.name.trim());
    return url.toString();
  } catch {
    // If relative or custom format
    const query = new URLSearchParams();
    if (customer?.email) query.set("email", customer.email.trim().toLowerCase());
    if (customer?.name) query.set("name", customer.name.trim());
    const queryString = query.toString();
    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
  }
}

/**
 * Save custom Dodo links from Nikita's private dashboard
 */
export function saveCustomDodoLinks(links: Record<string, string>): void {
  localStorage.setItem("astraeon_dodo_links", JSON.stringify(links));
}

/**
 * Get custom Dodo links stored locally
 */
export function getCustomDodoLinks(): Record<string, string> {
  return JSON.parse(localStorage.getItem("astraeon_dodo_links") || "{}");
}
