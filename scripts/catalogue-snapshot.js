/**
 * Storefront token resolution and the committed catalogue snapshot.
 *
 * Build scripts accept either env name. Deploy Previews often have neither,
 * so catalogue URLs fall back to the sitemap already committed in the repo.
 */

export const STOREFRONT_TOKEN_ENV_NAMES = ['VITE_SF_STOREFRONT_TOKEN', 'SF_STOREFRONT_TOKEN'];

export function readStorefrontToken(env = process.env) {
  for (const name of STOREFRONT_TOKEN_ENV_NAMES) {
    const value = env?.[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

export function missingStorefrontTokenWarning(scope) {
  return `[${scope}] Warning: Shopify Storefront token is missing. Checked VITE_SF_STOREFRONT_TOKEN and SF_STOREFRONT_TOKEN. Using the committed catalogue snapshot instead of the live Storefront API.`;
}

export function catalogueSource(env = process.env) {
  const token = readStorefrontToken(env);
  if (token) return { source: 'storefront', token };
  return {
    source: 'committed-snapshot',
    token: '',
    warning: missingStorefrontTokenWarning('sitemap'),
  };
}

const xmlUnescape = (value) => String(value)
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&apos;/g, "'");

const handleFromLocation = (location, section) => {
  let parsed;
  try {
    parsed = new URL(xmlUnescape(location));
  } catch {
    return null;
  }
  const match = parsed.pathname.match(new RegExp(`^/${section}/([^/]+)/?$`));
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
};

export function parseCommittedCatalogueSnapshot(xml) {
  const products = [];
  const collections = [];
  const updates = [];
  const blogArticles = [];

  for (const block of String(xml || '').split(/<url\b[^>]*>/i).slice(1)) {
    const location = block.match(/<loc>([^<]+)<\/loc>/i)?.[1];
    if (!location) continue;
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/i)?.[1];
    const images = [...block.matchAll(/<image:loc>([^<]+)<\/image:loc>(?:\s*<image:title>([^<]*)<\/image:title>)?/gi)]
      .map((match) => ({
        url: xmlUnescape(match[1]),
        altText: match[2] ? xmlUnescape(match[2]) : undefined,
      }))
      .filter((image) => image.url);

    const productHandle = handleFromLocation(location, 'products');
    if (productHandle) {
      products.push({
        handle: productHandle,
        title: images.find((image) => image.altText)?.altText || productHandle,
        updatedAt: lastmod,
        collections: [],
        images,
      });
      continue;
    }

    const collectionHandle = handleFromLocation(location, 'collections');
    if (collectionHandle) {
      collections.push({ handle: collectionHandle, updatedAt: lastmod });
      continue;
    }

    const updateHandle = handleFromLocation(location, 'updates');
    if (updateHandle) {
      updates.push({ handle: updateHandle, publishedAt: lastmod });
      continue;
    }

    const blogHandle = handleFromLocation(location, 'blog');
    if (blogHandle) blogArticles.push({ handle: blogHandle, publishedAt: lastmod });
  }

  return { products, collections, updates, blogArticles };
}

export function assertCommittedCatalogue(catalogue) {
  if (!catalogue?.products?.length) {
    throw new Error('[sitemap] Committed catalogue snapshot has no products');
  }
  if (!catalogue?.collections?.length) {
    throw new Error('[sitemap] Committed catalogue snapshot has no collections');
  }
  return catalogue;
}
