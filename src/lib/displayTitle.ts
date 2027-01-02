const LONG_DASH = /[\u2013\u2014]/;

/** Show Shopify titles without en or em dashes. Does not change catalogue data. */
export function displayTitleWithoutLongDashes(title: string) {
  return title
    .replace(/\s*[\u2013\u2014]\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .replace(/,\s*,/g, ",")
    .trim();
}

export function titleHasLongDash(title: string) {
  return LONG_DASH.test(title);
}
