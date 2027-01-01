/** Shopify vendors that name a product line, not a separate brand. */
const VENDOR_BRAND_ALIASES: Record<string, { brand: string; collectionHandle: string }> = {
  "rose sunkiss": { brand: "Island Vibes", collectionHandle: "island-vibes-tanning" },
  "rose sun kiss": { brand: "Island Vibes", collectionHandle: "island-vibes-tanning" },
};

function vendorBrandAlias(vendor?: string) {
  const key = vendor?.trim().toLowerCase().replace(/\s+/g, " ") ?? "";
  return VENDOR_BRAND_ALIASES[key];
}

/** Use a real vendor, or an explicit brand prefix in the catalogue title.
 * A retailer vendor is not evidence that an item is manufactured by Hair Pinns.
 */
export function productBrand(product: { vendor?: string; title?: string }): string | undefined {
  const alias = vendorBrandAlias(product.vendor);
  if (alias) return alias.brand;
  const vendor = product.vendor?.trim();
  if (vendor && !/^hair\s+pinns(?:\b|$)/i.test(vendor)) return vendor;
  const prefix = product.title?.match(/^(Juuce|Wet Brush|Aromaganic|QIQI|Pure)(?=\s|$)/i)?.[1];
  return prefix ? ({ juuce: "Juuce", "wet brush": "Wet Brush", aromaganic: "Aromaganic", qiqi: "QIQI", pure: "Pure" }[prefix.toLowerCase()]) : undefined;
}

const BRAND_COLLECTION_HANDLES: Record<string, string> = {
  juuce: "juuce-botanicals",
  pure: "pure-certified-organic-hair-care",
  qiqi: "qiqi",
  aromaganic: "aromaganic",
  "wet brush": "wet-brush-detanglers",
  "island vibes": "island-vibes-tanning",
};

const HANDLE_COLLECTION_HANDLES: Record<string, string> = {
  "hair-pinns-gift-card": "hair-pinns-accessories",
  "hydrate-bundle": "haircare-bundles-gift-sets",
};

export function recommendationCollection(product: { handle?: string; vendor?: string; title?: string; collections?: { edges?: { node: { handle: string; title?: string } }[] } }): string | undefined {
  const alias = vendorBrandAlias(product.vendor);
  if (alias) return alias.collectionHandle;
  const collections = product.collections?.edges?.map(edge => edge.node) || [];
  const brand = productBrand(product)?.toLowerCase();
  const branded = brand && collections.find(collection =>
    collection.handle.toLowerCase() === brand.replace(/\s+/g, "-") ||
    collection.title?.toLowerCase().startsWith(`${brand} `));
  if (branded) return branded.handle;
  const fromCollections = collections.find(collection => !/(?:^|[-\s])(?:all|sale|gifts?|clearance|new|frontpage|featured)(?:$|[-\s])/i.test(collection.handle))?.handle;
  if (fromCollections) return fromCollections;
  if (brand && BRAND_COLLECTION_HANDLES[brand]) return BRAND_COLLECTION_HANDLES[brand];
  return product.handle ? HANDLE_COLLECTION_HANDLES[product.handle] : undefined;
}
