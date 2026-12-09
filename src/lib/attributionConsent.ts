interface CustomerPrivacy {
  marketingAllowed?: () => boolean;
}

/** Only Shopify’s affirmative processing permission allows ad identifiers. */
export function marketingAttributionAllowed(): boolean {
  if (typeof window === 'undefined') return false;
  const privacy = (window as Window & { Shopify?: { customerPrivacy?: CustomerPrivacy } }).Shopify?.customerPrivacy;
  if (typeof privacy?.marketingAllowed !== 'function') return false;
  try {
    return privacy.marketingAllowed() === true;
  } catch {
    return false;
  }
}
