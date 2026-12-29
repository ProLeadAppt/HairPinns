/** Products that currently have only one inbound internal page. */
export const WEAKLY_LINKED_PRODUCT_HANDLES = [
  "hair-pinns-gift-card",
  "hydrate-bundle",
  "island-vibes-application-mit",
  "island-vibes-fade-tan-remover",
  "island-vibes-self-tanning-foam",
  "pet-brush-by-wet-brush-pet-detangling-brushes",
  "rose-sunkiss-fix-hands-feet-face-tan-mist",
  "wet-brush-mini-detangler",
] as const;

/**
 * Extra collection pages that should list a product when Shopify membership
 * does not already include it. Prices and titles still come from Shopify.
 */
export const COLLECTION_EXTRA_PRODUCT_HANDLES: Record<string, readonly string[]> = {
  "hair-tools-brushes": ["wet-brush-mini-detangler"],
  "juuce-botanicals": ["hydrate-bundle"],
  "wet-brush-detanglers": ["wet-brush-mini-detangler"],
};

/**
 * Handles to include first in the Pairs well with shelf for a collection.
 * Sibling product pages then link to the weakly linked items in the same range.
 */
export const COLLECTION_RECOMMENDATION_PRIORITY: Record<string, readonly string[]> = {
  "island-vibes-tanning": [
    "island-vibes-self-tanning-foam",
    "island-vibes-application-mit",
    "island-vibes-fade-tan-remover",
    "rose-sunkiss-fix-hands-feet-face-tan-mist",
  ],
  "wet-brush-detanglers": [
    "wet-brush-mini-detangler",
    "pet-brush-by-wet-brush-pet-detangling-brushes",
  ],
  "hair-tools-brushes": ["wet-brush-mini-detangler"],
  "haircare-bundles-gift-sets": ["hydrate-bundle"],
  "juuce-botanicals": ["hydrate-bundle"],
  "hair-pinns-accessories": ["hair-pinns-gift-card"],
};

type RecommendationProduct = {
  handle?: string;
  availableForSale?: boolean;
};

export function extraCollectionProductHandles(collectionHandle: string | undefined): string[] {
  if (!collectionHandle) return [];
  return [...(COLLECTION_EXTRA_PRODUCT_HANDLES[collectionHandle] ?? [])];
}

export function selectPairsWellProducts<T extends RecommendationProduct>(
  products: T[],
  currentHandle: string | undefined,
  collectionHandle: string | undefined,
  limit = 3,
): T[] {
  const eligible = products.filter((product) => {
    if (!product.handle) return false;
    if (currentHandle && product.handle === currentHandle) return false;
    return product.availableForSale !== false;
  });

  const picked: T[] = [];
  const seen = new Set<string>();
  const priority = collectionHandle ? COLLECTION_RECOMMENDATION_PRIORITY[collectionHandle] ?? [] : [];

  for (const handle of priority) {
    const match = eligible.find((product) => product.handle === handle);
    if (!match || seen.has(handle)) continue;
    picked.push(match);
    seen.add(handle);
    if (picked.length >= limit) return picked;
  }

  for (const product of eligible) {
    if (!product.handle || seen.has(product.handle)) continue;
    picked.push(product);
    seen.add(product.handle);
    if (picked.length >= limit) break;
  }

  return picked;
}
