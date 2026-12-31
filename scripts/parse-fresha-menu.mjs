#!/usr/bin/env node
/**
 * Parse a saved Fresha venue page into a service table.
 * Reads service and variant rows from __NEXT_DATA__, not from JSON-LD.
 *
 * Usage:
 *   node scripts/parse-fresha-menu.mjs <saved-html> <output-json>
 */
import { readFileSync, writeFileSync } from "node:fs";

const htmlPath = process.argv[2];
const outPath = process.argv[3];
if (!htmlPath || !outPath) {
  console.error("Usage: node scripts/parse-fresha-menu.mjs <saved-html> <output-json>");
  process.exit(1);
}

const html = readFileSync(htmlPath, "utf8");
const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
if (!match) {
  console.error("No __NEXT_DATA__ script found");
  process.exit(1);
}

const data = JSON.parse(match[1]);
const location = data?.props?.pageProps?.dehydratedState?.queries?.[0]?.state?.data?.result?.location;
if (!location?.services) {
  console.error("No location.services in __NEXT_DATA__");
  process.exit(1);
}

const clean = (value) => {
  if (value == null) return null;
  return String(value).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
};

const priceFromFormatted = (formatted, fallback) => {
  if (!formatted) return fallback ?? null;
  if (formatted.toLowerCase() === "free") return 0;
  const num = formatted.replace(/[^0-9.]/g, "");
  if (!num) return fallback ?? null;
  const value = Number(num);
  return Number.isInteger(value) ? value : value;
};

const rows = [];
for (const group of location.services) {
  const category = clean(group.name);
  for (const item of group.items || []) {
    const service = clean(item.name);
    const variants = item.variants || [];
    const parentFormatted = clean(item.formattedRetailPrice);
    const offerItemId = clean(item.id);
    rows.push({
      category,
      group: variants.length ? service : category,
      service,
      variant: null,
      price: item.retailPrice?.value ?? priceFromFormatted(parentFormatted),
      formattedPrice: parentFormatted,
      from: item.priceType === "STARTS_AT" || (parentFormatted || "").toLowerCase().startsWith("from"),
      duration: clean(item.caption),
      priceType: item.priceType || null,
      freshaOfferItemId: offerItemId,
      freshaServiceId: item.serviceId != null ? String(item.serviceId) : offerItemId,
      bookableOnline: true,
    });
    for (const variant of variants) {
      const formatted = clean(variant.formattedRetailPrice);
      rows.push({
        category,
        group: service,
        service,
        variant: clean(variant.name),
        price: priceFromFormatted(formatted),
        formattedPrice: formatted,
        from: (formatted || "").toLowerCase().startsWith("from"),
        duration: clean(variant.caption),
        priceType: (formatted || "").toLowerCase().startsWith("from") ? "STARTS_AT" : "FIXED",
        freshaVariantId: variant.id != null ? String(variant.id) : null,
        freshaOfferItemId: offerItemId,
        freshaServiceId: item.serviceId != null ? String(item.serviceId) : offerItemId,
        bookableOnline: true,
      });
    }
  }
}

const output = {
  source: "saved",
  sourceFile: htmlPath,
  sourceUrl: "https://www.fresha.com/a/hair-pinns-bangor-studio-bangor-60-goorgool-road-eb7ff3lb",
  parser: "scripts/parse-fresha-menu.mjs reads location.services and variants from __NEXT_DATA__",
  venue: clean(location.name),
  serviceCountReportedByFresha: location.serviceCount ?? null,
  priceRange: location.servicePriceRange ?? null,
  rowCount: rows.length,
  rows,
};

writeFileSync(outPath, `${JSON.stringify(output, null, 2)}\n`);
console.log(`Wrote ${rows.length} rows to ${outPath}`);
