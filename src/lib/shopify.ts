import { canonicalSiteUrl } from "@/config/businessConfig";
import { projectConfig } from "@/config/projectConfig";
import {
  excludeRetiredProductEdges,
  isRetiredProductHandle,
} from "@/config/retiredProducts";
import { mapAjaxProduct, mapPublicCollection } from "@/lib/publicCatalogue";

const { domain, storefrontToken, apiVersion, storeUrl } = projectConfig.shopify;

// Deduplicate identical read-only Shopify requests during build/prerender.
// This is a big win for the 200+ route prerender pass where the same
// collections/products are fetched repeatedly across pages.
const shopifyRequestCache = new Map<string, Promise<any>>();

// Get endpoint lazily - only validate when actually needed
function getEndpoint(): string {
  if (!domain) {
    console.warn("[Shopify] VITE_SHOPIFY_MYSHOPIFY_DOMAIN environment variable is missing");
    throw new Error("Shopify configuration is missing. Please set VITE_SHOPIFY_MYSHOPIFY_DOMAIN environment variable.");
  }
  if (!storefrontToken) {
    console.warn("[Shopify] Storefront token is missing. Checked VITE_SF_STOREFRONT_TOKEN and SF_STOREFRONT_TOKEN.");
    throw new Error("Shopify configuration is missing. Please set VITE_SF_STOREFRONT_TOKEN or SF_STOREFRONT_TOKEN.");
  }
  if (!apiVersion) {
    console.warn("[Shopify] VITE_SF_API_VERSION environment variable is missing");
    throw new Error("Shopify configuration is missing. Please set VITE_SF_API_VERSION environment variable.");
  }
  return `https://${domain}/api/${apiVersion}/graphql.json`;
}

/**
 * Fetch data from Shopify Storefront API
 * Used for public product and collection reads plus Storefront cart mutations.
 * The /api/checkout function resolves the final Shopify checkout URL server-side.
 */
export async function fetchShopify<T>(
  query: string,
  variables: Record<string, any> = {},
  options: { cache?: boolean; timeoutMs?: number; signal?: AbortSignal } = {}
): Promise<T> {
  // A cancelled route must never poison another caller's cached request.
  const shouldCache = options.cache !== false && !options.signal;
  const cacheKey = JSON.stringify({ query, variables, timeoutMs: options.timeoutMs });
  if (shouldCache) {
    const cached = shopifyRequestCache.get(cacheKey);
    if (cached) {
      return cached as Promise<T>;
    }
  }

  const request = (async () => {
    const endpoint = getEndpoint();
    const token = storefrontToken || '';
    const controller = new AbortController();
    const abortFromCaller = () => controller.abort(options.signal?.reason);
    if (options.signal?.aborted) abortFromCaller();
    else options.signal?.addEventListener("abort", abortFromCaller, { once: true });
    const timeout = options.timeoutMs
      ? setTimeout(() => controller.abort(new DOMException("Product request timed out", "TimeoutError")), options.timeoutMs)
      : undefined;
    try {
      if (controller.signal.aborted) throw controller.signal.reason;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Storefront-Access-Token": token,
        },
        body: JSON.stringify({ query, variables }),
        signal: controller.signal,
      });

      if (!res.ok) throw new Error(`Shopify request failed (${res.status})`);
      const json = await res.json();
      // Also discard a late response from transports which ignored cancellation.
      if (controller.signal.aborted) throw controller.signal.reason;

      if (json.errors) {
        console.error("Shopify API errors:", json.errors);
        throw new Error(JSON.stringify(json.errors));
      }

      return json.data as T;
    } finally {
      if (timeout !== undefined) clearTimeout(timeout);
      options.signal?.removeEventListener("abort", abortFromCaller);
    }
  })();

  if (shouldCache) shopifyRequestCache.set(cacheKey, request);

  try {
    return await request;
  } catch (error) {
    if (shouldCache) shopifyRequestCache.delete(cacheKey);
    throw error;
  }
}

/**
 * Get product by handle
 */
export async function getProductByHandle(handle: string) {
  return loadProductByHandle(handle);
}

let announcedPublicCatalogue = false;

function announcePublicCatalogue() {
  if (announcedPublicCatalogue) return;
  announcedPublicCatalogue = true;
  console.warn("[Shopify] Warning: Shopify Storefront token is missing. Checked VITE_SF_STOREFRONT_TOKEN and SF_STOREFRONT_TOKEN. Using the public Online Store catalogue.");
}

let catalogueFallbackPromise = null;

function readCatalogueFallback() {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!catalogueFallbackPromise) {
    catalogueFallbackPromise = fetch(new URL("/catalogue-fallback.json", window.location.href).toString())
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null);
  }
  return catalogueFallbackPromise;
}

async function fetchPublicJson(path: string, signal?: AbortSignal) {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    if (signal?.aborted) throw signal.reason;
    try {
      const response = await fetch(`https://${domain}${path}`, { signal });
      if (response.status === 404) return null;
      if (response.ok) return response.json();
      lastError = new Error(`Public catalogue request failed (${response.status})`);
      if (response.status !== 429 && response.status < 500) throw lastError;
    } catch (error) {
      if (signal?.aborted) throw signal.reason ?? error;
      lastError = error;
      if (error instanceof Error && error.message.startsWith('Public catalogue request failed (4') && !error.message.includes('(429)')) {
        throw error;
      }
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 200 * attempt));
  }
  throw lastError instanceof Error ? lastError : new Error('Public catalogue request failed');
}

async function loadPublicProduct(handle: string, signal?: AbortSignal) {
  announcePublicCatalogue();
  const snapshot = await readCatalogueFallback();
  const cached = snapshot?.products?.[handle];
  if (cached) {
    const mapped = mapAjaxProduct(cached);
    if (mapped?.id) return mapped;
  }
  const product = await fetchPublicJson(`/products/${encodeURIComponent(handle)}.js`, signal);
  if (!product) return null;
  const mapped = mapAjaxProduct(product);
  if (!mapped?.id) throw new Error("Shopify returned an invalid product response");
  return mapped;
}

async function loadPublicCollection(handle: string) {
  announcePublicCatalogue();
  const snapshot = await readCatalogueFallback();
  const cached = snapshot?.collections?.[handle];
  if (cached?.collection) return mapPublicCollection(cached.collection, cached.products || []);
  const meta = await fetchPublicJson(`/collections/${encodeURIComponent(handle)}.json`);
  if (!meta?.collection) return null;
  const products = [];
  for (let page = 1; page <= 20; page += 1) {
    const payload = await fetchPublicJson(`/collections/${encodeURIComponent(handle)}/products.json?limit=250&page=${page}`);
    const batch = Array.isArray(payload?.products) ? payload.products : [];
    products.push(...batch);
    if (batch.length < 250) break;
  }
  return mapPublicCollection(meta.collection, products);
}

/** Fresh, bounded product reads; null means a confirmed absent/retired product. */
export async function loadProductByHandle(handle: string, signal?: AbortSignal) {
  if (isRetiredProductHandle(handle)) return null;

  if (!storefrontToken) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (signal?.aborted) throw signal.reason;
      try {
        return await loadPublicProduct(handle, signal);
      } catch (error) {
        if (signal?.aborted || attempt === 1) throw error;
      }
    }
  }

  const query = `
    query getProduct($handle: String!) {
      product(handle: $handle) {
        id
        title
        handle
        description
        descriptionHtml
        availableForSale
        vendor
        productType
        tags
        collections(first: 20) {
          edges { node { handle title } }
        }
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
        compareAtPriceRange {
          minVariantPrice {
            amount
            currencyCode
          }
        }
        images(first: 100) {
          edges {
            node {
              id
              url
              altText
              width
              height
            }
          }
        }
        variants(first: 100) {
          edges {
            node {
              id
              title
              sku
              barcode
              mpn: metafield(namespace: "custom", key: "mpn") { value }
              googleMpn: metafield(namespace: "mm-google-shopping", key: "mpn") { value }
              availableForSale
              quantityAvailable
              requiresShipping
              price {
                amount
                currencyCode
              }
              compareAtPrice {
                amount
                currencyCode
              }
              selectedOptions {
                name
                value
              }
              image {
                id
                url
              }
            }
          }
        }
      }
    }
  `;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    if (signal?.aborted) throw signal.reason;
    try {
      // Prices, availability and a previously missing product can change during
      // a browsing session. Never retain either positive or negative reads.
      const data = await fetchShopify<{ product: any }>(query, { handle }, { cache: false, timeoutMs: 8000, signal });
      if (!data || !Object.prototype.hasOwnProperty.call(data, "product")) {
        throw new Error("Shopify returned an incomplete product response");
      }
      if (data.product !== null && (!data.product || typeof data.product !== "object" || typeof data.product.id !== "string")) {
        throw new Error("Shopify returned an invalid product response");
      }
      return data.product;
    } catch (error) {
      // Retry this read once. Mutations elsewhere in the client are untouched.
      if (signal?.aborted || attempt === 1) throw error;
    }
  }
}

/**
 * Get collection by handle
 */
export async function getCollectionByHandle(handle: string) {
  if (!storefrontToken) {
    try {
      return await loadPublicCollection(handle);
    } catch (error) {
      console.error(`Failed to fetch collection ${handle}:`, error);
      return null;
    }
  }

  const query = `
    query getCollection($handle: String!, $cursor: String) {
      collection(handle: $handle) {
        id
        title
        handle
        description
        descriptionHtml
        image {
          id
          url
          altText
          width
          height
        }
        products(first: 50, after: $cursor) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges {
            node {
              id
              title
              handle
              productType
              tags
              availableForSale
              priceRange {
                minVariantPrice {
                  amount
                  currencyCode
                }
                maxVariantPrice {
                  amount
                  currencyCode
                }
              }
              compareAtPriceRange {
                minVariantPrice {
                  amount
                  currencyCode
                }
              }
              images(first: 1) {
                edges {
                  node {
                    id
                    url
                    altText
                  }
                }
              }
              variants(first: 100) {
                edges {
                  node {
                    id
                    title
                    availableForSale
                    quantityAvailable
                    requiresShipping
                    price {
                      amount
                      currencyCode
                    }
                    compareAtPrice {
                      amount
                      currencyCode
                    }
                    image {
                      url
                      altText
                    }
                  }
                }
                pageInfo {
                  hasNextPage
                }
              }
            }
          }
        }
      }
    }
  `;

  try {
    // Collection membership, prices and variant availability can change while
    // a customer keeps this tab open. Do not retain responses across visits.
    const first = await fetchShopify<{ collection: any }>(query, { handle, cursor: null }, { cache: false });
    const collection = first.collection;
    if (!collection?.products?.edges) return collection;

    const allEdges = [...collection.products.edges];
    let pageInfo = collection.products.pageInfo;
    const seenCursors = new Set<string>();
    while (pageInfo?.hasNextPage) {
      const cursor = pageInfo.endCursor;
      if (!cursor || seenCursors.has(cursor) || seenCursors.size >= 100) throw new Error(`Collection ${handle} pagination did not advance`);
      seenCursors.add(cursor);
      const next = await fetchShopify<{ collection: any }>(query, { handle, cursor }, { cache: false });
      if (!next.collection?.products?.edges) throw new Error(`Collection ${handle} pagination returned no products`);
      allEdges.push(...next.collection.products.edges);
      pageInfo = next.collection.products.pageInfo;
    }
    const seenProducts = new Set<string>();
    const uniqueEdges = allEdges.filter((edge) => {
      if (seenProducts.has(edge.node.id)) return false;
      seenProducts.add(edge.node.id);
      return true;
    });
    collection.products.edges = excludeRetiredProductEdges(uniqueEdges);
    collection.products.pageInfo = pageInfo;
    return collection;
  } catch (error) {
    console.error(`Failed to fetch collection ${handle}:`, error);
    return null;
  }
}

/**
 * Search products by query string
 */
export async function searchProducts(query: string, first: number = 20) {
  const searchQuery = `
    query searchProducts($query: String!, $first: Int!) {
      products(first: $first, query: $query) {
        edges {
          node {
            id
            title
            handle
            description
            availableForSale
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
              maxVariantPrice {
                amount
                currencyCode
              }
            }
            compareAtPriceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            images(first: 1) {
              edges {
                node {
                  id
                  url
                  altText
                  width
                  height
                }
              }
            }
            variants(first: 1) {
              edges {
                node {
                  id
                  title
                  availableForSale
                  price {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
        }
        pageInfo {
          hasNextPage
          hasPreviousPage
          startCursor
          endCursor
        }
      }
    }
  `;

  try {
    // Build Shopify search query
    // Shopify supports: title:query, product_type:query, vendor:query, tag:query
    // Special case: "*" means get all products (empty query)
    let shopifyQuery: string;
    if (query === "*" || query.trim() === "") {
      // Get all available products
      shopifyQuery = "available_for_sale:true";
    } else {
      shopifyQuery = `title:*${query}* OR description:*${query}* OR tag:*${query}*`;
    }
    
    const data = await fetchShopify<{ products: any }>(searchQuery, { 
      query: shopifyQuery,
      first 
    });
    
    const activeProductEdges = excludeRetiredProductEdges(data.products.edges);

    return {
      products: activeProductEdges.map((edge: any) => edge.node),
      pageInfo: data.products.pageInfo,
    };
  } catch (error) {
    console.error(`Failed to search products for "${query}":`, error);
    return {
      products: [],
      pageInfo: {
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: null,
        endCursor: null,
      },
    };
  }
}


/**
 * Create a new cart with AU country code
 */
export async function cartCreate(lines: Array<{ merchandiseId: string; quantity: number }>) {
  const query = `
    mutation cartCreate($input: CartInput!) {
      cartCreate(input: $input) {
        cart {
          id
          checkoutUrl
          discountCodes {
            code
            applicable
          }
          lines(first: 100) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    price {
                      amount
                      currencyCode
                    }
                    product {
                      title
                      handle
                      tags
                    }
                  }
                }
              }
            }
          }
          cost {
            totalAmount {
              amount
              currencyCode
            }
            subtotalAmount {
              amount
              currencyCode
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  try {
    const data = await fetchShopify<{ cartCreate: any }>(query, {
      input: { 
        lines,
        buyerIdentity: {
          countryCode: "AU"
        }
      },
    });

    if (data.cartCreate.userErrors?.length > 0) {
      console.error("Cart create errors:", data.cartCreate.userErrors);
      throw new Error(data.cartCreate.userErrors[0].message);
    }

    return data.cartCreate.cart;
  } catch (error) {
    console.error("Failed to create cart:", error);
    throw error;
  }
}

/**
 * Add lines to existing cart
 */
export async function cartLinesAdd(
  cartId: string,
  lines: Array<{ merchandiseId: string; quantity: number }>
) {
  const query = `
    mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart {
          id
          checkoutUrl
          discountCodes {
            code
            applicable
          }
          lines(first: 100) {
            edges {
              node {
                id
                quantity
                merchandise {
                  ... on ProductVariant {
                    id
                    title
                    price {
                      amount
                      currencyCode
                    }
                    product {
                      title
                      handle
                      tags
                    }
                  }
                }
              }
            }
          }
          cost {
            totalAmount {
              amount
              currencyCode
            }
            subtotalAmount {
              amount
              currencyCode
            }
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  try {
    const data = await fetchShopify<{ cartLinesAdd: any }>(query, {
      cartId,
      lines,
    });

    if (data.cartLinesAdd.userErrors?.length > 0) {
      console.error("Cart lines add errors:", data.cartLinesAdd.userErrors);
      throw new Error(data.cartLinesAdd.userErrors[0].message);
    }

    return data.cartLinesAdd.cart;
  } catch (error) {
    console.error("Failed to add cart lines:", error);
    throw error;
  }
}

/**
 * Get cart by ID (for displaying cart contents in mini cart)
 */
export async function getCart(cartId: string) {
  const query = `
    query getCart($cartId: ID!) {
      cart(id: $cartId) {
        id
        checkoutUrl
        discountCodes {
          code
          applicable
        }
        lines(first: 100) {
          edges {
            node {
              id
              quantity
              merchandise {
                ... on ProductVariant {
                  id
                  title
                  price {
                    amount
                    currencyCode
                  }
                  product {
                    id
                    title
                    handle
                    tags
                  }
                  image {
                    url
                    altText
                  }
                }
              }
            }
          }
        }
        cost {
          totalAmount {
            amount
            currencyCode
          }
          subtotalAmount {
            amount
            currencyCode
          }
        }
      }
    }
  `;
  // Carts are mutable. Never serve cart reads from the product/catalogue cache.
  const data = await fetchShopify<{ cart: any }>(query, { cartId }, { cache: false });
  return data.cart;
}

/**
 * Replace the cart discount-code list and return application status.
 */
export async function cartDiscountCodesUpdate(cartId: string, discountCodes: string[]) {
  const query = `
    mutation cartDiscountCodesUpdate($cartId: ID!, $discountCodes: [String!]!) {
      cartDiscountCodesUpdate(cartId: $cartId, discountCodes: $discountCodes) {
        cart {
          id
          checkoutUrl
          cost {
            totalAmount {
              amount
              currencyCode
            }
          }
          discountCodes {
            code
            applicable
          }
        }
        userErrors {
          field
          message
        }
        warnings {
          code
          message
        }
      }
    }
  `;

  const data = await fetchShopify<{ cartDiscountCodesUpdate: any }>(
    query,
    { cartId, discountCodes },
    { cache: false },
  );
  const payload = data.cartDiscountCodesUpdate;
  if (payload.userErrors?.length > 0) {
    throw new Error(payload.userErrors[0].message);
  }
  return {
    cart: payload.cart,
    warnings: payload.warnings ?? [],
  };
}

/**
 * Get shop info (sanity check)
 */
export async function getShopInfo() {
  const query = `
    query {
      shop {
        name
        primaryDomain {
          url
        }
      }
    }
  `;

  try {
    const data = await fetchShopify<{ shop: { name: string; primaryDomain: { url: string } } }>(query);
    console.log("✅ Shopify connected:", data.shop.name);
    return data.shop;
  } catch (error) {
    console.error("❌ Shopify connection failed:", error);
    throw error;
  }
}

/**
 * Get all collections (for debugging)
 */
export async function getAllCollections(first: number = 20) {
  const query = `
    query getCollections($first: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            handle
            title
            description
            image {
              id
              url
              altText
            }
            products(first: 1) {
              edges {
                node {
                  id
                  images(first: 1) {
                    edges {
                      node {
                        url
                        altText
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;
  
  try {
    const data = await fetchShopify<{ collections: any }>(query, { first });
    return data.collections.edges.map((edge: any) => edge.node);
  } catch (error) {
    console.error("❌ Failed to fetch collections:", error);
    throw error;
  }
}

/**
 * Get product URL for fallback
 */
export function getProductUrl(handle: string): string {
  return canonicalSiteUrl(`/products/${handle}`);
}

/**
 * Get collection URL for fallback
 */
export function getCollectionUrl(handle: string): string {
  return `${storeUrl}/collections/${handle}`;
}

export { storeUrl };
