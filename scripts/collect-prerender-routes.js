/**
 * Collect all routes that should be prerendered at build time.
 * Used by vite.config.ts to feed vite-plugin-prerender.
 * Reads dynamic slugs from data files + Shopify API.
 */
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { SERVICE_ROUTES } from './service-routes.js';
import { isIndexableRoute } from './route-policy.js';
import { parseLocationSlugs } from './sitemap-utils.js';
import { excludeRetiredProductHandles } from './retired-products.js';
import {
  CHRISTMAS_PRODUCTS,
  PUBLIC_COLLECTION_HANDLES,
  REQUIRED_CATALOGUE_PRODUCTS,
} from '../src/config/commerceNavigation.data.js';
import { collectShopifyConnection } from './shopify-pagination.js';
import {
  readShopifyRouteCache,
  writeShopifyRouteCache,
} from './shopify-route-cache.js';
import {
  missingStorefrontTokenWarning,
  parseCommittedCatalogueSnapshot,
  readStorefrontToken,
} from './catalogue-snapshot.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const PRERENDER_ONLY_ROUTES = new Set(['/collections/jenas-daily-trio']);

// Load .env if present
if (existsSync(resolve(root, '.env'))) {
  const env = readFileSync(resolve(root, '.env'), 'utf8');
  env.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match && !process.env[match[1].trim()]) {
      const val = match[2].trim().replace(/^["']|["']$/g, '');
      process.env[match[1].trim()] = val;
    }
  });
}

function extractObjectKeys(filePath) {
  if (!existsSync(filePath)) return [];
  const content = readFileSync(filePath, 'utf8');
  return [...(content.match(/"([a-z0-9-]+)":\s*\{/g) || [])]
    .map((m) => m.replace(/"([a-z0-9-]+)":\s*\{/, '$1'))
    .filter((s) => s.length > 1);
}

function extractBlogSlugs(filePath) {
  if (!existsSync(filePath)) return [];
  const content = readFileSync(filePath, 'utf8');
  return [...(content.match(/slug:\s*["']([^"']+)["']/g) || [])]
    .map((m) => m.replace(/slug:\s*["']([^"']+)["']/, '$1'))
    .filter((s) => s.length > 2);
}

let snapshotCatalogue;
let announcedSnapshot = false;

function committedCatalogue() {
  if (!announcedSnapshot) {
    console.warn(missingStorefrontTokenWarning('prerender'));
    announcedSnapshot = true;
  }
  if (!snapshotCatalogue) {
    const snapshotPath = resolve(root, 'public', 'sitemap.xml');
    if (!existsSync(snapshotPath)) {
      throw new Error('[prerender] Missing Shopify Storefront token and committed catalogue snapshot public/sitemap.xml');
    }
    snapshotCatalogue = parseCommittedCatalogueSnapshot(readFileSync(snapshotPath, 'utf8'));
  }
  return snapshotCatalogue;
}

async function fetchShopifyHandles(type) {
  const cachedHandles = readShopifyRouteCache(type);
  if (cachedHandles) return cachedHandles;

  const domain = process.env.VITE_SHOPIFY_MYSHOPIFY_DOMAIN || process.env.SHOPIFY_MYSHOPIFY_DOMAIN || 'femtat-zu.myshopify.com';
  const token = readStorefrontToken();
  const version = process.env.VITE_SF_API_VERSION || process.env.SF_API_VERSION || '2026-07';
  if (!token) {
    if (type !== 'products' && type !== 'collections') {
      throw new Error(`[prerender] Committed catalogue snapshot cannot supply ${type}`);
    }
    const catalogue = committedCatalogue();
    const handles = (type === 'products' ? catalogue.products : catalogue.collections).map((entry) => entry.handle).filter(Boolean);
    if (type === 'products') {
      const collectionHandles = (catalogue.collections || []).map((entry) => entry.handle).filter(Boolean);
      for (const collectionHandle of collectionHandles) {
        for (let page = 1; page <= 20; page += 1) {
          try {
            const response = await fetch(`https://${domain}/collections/${encodeURIComponent(collectionHandle)}/products.json?limit=250&page=${page}`);
            if (!response.ok) break;
            const payload = await response.json();
            const batch = Array.isArray(payload?.products) ? payload.products : [];
            for (const product of batch) {
              if (product?.handle) handles.push(product.handle);
            }
            if (batch.length < 250) break;
          } catch {
            break;
          }
        }
      }
    }
    const uniqueHandles = [...new Set(handles)];
    if (uniqueHandles.length === 0) {
      throw new Error(`[prerender] Committed catalogue snapshot has no ${type}`);
    }
    writeShopifyRouteCache({ [type]: uniqueHandles });
    return uniqueHandles;
  }

  const query = `query catalogueHandles($after: String) {
    ${type}(first: 100, after: $after) {
      edges { node { handle } }
      pageInfo { hasNextPage endCursor }
    }
  }`;

  const nodes = await collectShopifyConnection(async (after) => {
    let res;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        res = await fetch(`https://${domain}/api/${version}/graphql.json`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': token,
          },
          body: JSON.stringify({ query, variables: { after } }),
        });
        if (res.ok || attempt === 3) break;
      } catch (error) {
        if (attempt === 3) throw error;
      }
      await new Promise((resolveDelay) => setTimeout(resolveDelay, 250 * (2 ** (attempt - 1))));
    }
    if (!res) throw new Error(`[prerender] Shopify ${type} request produced no response`);
    if (!res.ok) throw new Error(`[prerender] Shopify ${type} request failed with HTTP ${res.status}`);
    const json = await res.json();
    if (json.errors?.length) {
      throw new Error(`[prerender] Shopify ${type} query failed: ${json.errors.map((error) => error.message).join('; ')}`);
    }
    return json.data?.[type];
  }, type);

  const handles = nodes.map((node) => node.handle).filter(Boolean);

  writeShopifyRouteCache({ [type]: handles });
  return handles;
}

async function fetchUpdateArticleHandles(blogHandle = 'updates') {
  const domain = process.env.VITE_SHOPIFY_MYSHOPIFY_DOMAIN || process.env.SHOPIFY_MYSHOPIFY_DOMAIN || 'femtat-zu.myshopify.com';
  const token = readStorefrontToken();
  const version = process.env.VITE_SF_API_VERSION || process.env.SF_API_VERSION || '2026-07';
  if (!token) {
    const catalogue = committedCatalogue();
    return (blogHandle === 'blogs' ? catalogue.blogArticles : catalogue.updates).map((entry) => entry.handle).filter(Boolean);
  }

  const query = `query updateHandles($after: String, $blogHandle: String!) {
    blog(handle: $blogHandle) {
      articles(first: 100, after: $after, sortKey: PUBLISHED_AT, reverse: true) {
        edges { node { handle publishedAt } }
        pageInfo { hasNextPage endCursor }
      }
    }
  }`;

  const nodes = await collectShopifyConnection(async (after) => {
    const response = await fetch(`https://${domain}/api/${version}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': token,
      },
      body: JSON.stringify({ query, variables: { after, blogHandle } }),
    });
    if (!response.ok) throw new Error(`[prerender] Shopify updates request failed with HTTP ${response.status}`);
    const payload = await response.json();
    if (payload.errors?.length) {
      throw new Error(`[prerender] Shopify updates query failed: ${payload.errors.map((error) => error.message).join('; ')}`);
    }
    if (!payload.data?.blog) throw new Error('[prerender] Required Shopify blog "updates" is missing');
    return payload.data.blog.articles;
  }, 'updates', { allowEmpty: true });

  return nodes.filter((node) => blogHandle !== 'blogs' || Date.parse(node.publishedAt) >= Date.parse('2026-09-12T00:00:00Z'))
    .map((node) => node.handle).filter(Boolean);
}

export async function collectRoutes() {
  const routes = [];

  const staticPages = [
    '/', '/about', '/blog', '/updates', '/emails', '/contact', '/services', '/straight-up-smoothing', '/booking',
    '/faq', '/glossary', '/reviews', '/areas', '/collections', '/search',
    '/offers/free-extra',
    '/back-to-school',
    '/privacy', '/terms', '/policies/shipping', '/policies/returns',
    '/sitemap', '/404', '/collections/jenas-daily-trio',
  ];
  routes.push(...staticPages);

  const locationSource = readFileSync(resolve(root, 'src/data/locationPages.ts'), 'utf8');
  const areaSlugs = parseLocationSlugs(locationSource);
  areaSlugs.forEach((slug) => routes.push(`/areas/${slug}`));

  // /near/<slug> routes are deprecated (301 → /areas/<slug>-<postcode> in
  // netlify.toml). Skipping prerender + sitemap so we don't ship static HTML
  // for URLs that immediately redirect. The React route still resolves
  // locally for the few internal links that haven't been migrated.

  const blogSlugs = [...new Set(extractBlogSlugs(resolve(root, 'src/data/blogSummaries.ts')))];
  blogSlugs
    .map((slug) => `/blog/${slug}`)
    .filter(isIndexableRoute)
    .forEach((route) => routes.push(route));

  const updateHandles = await fetchUpdateArticleHandles();
  updateHandles.forEach((handle) => routes.push(`/updates/${handle}`));
  const emailCatalog = JSON.parse(readFileSync(resolve(root, 'src/data/emails/catalog.json'), 'utf8'));
  emailCatalog.forEach((entry) => routes.push(`/emails/${entry.slug}`));
  const shopifyBlogHandles = await fetchUpdateArticleHandles('blogs');
  shopifyBlogHandles.map((handle) => `/blog/${handle}`).filter(isIndexableRoute)
    .forEach((route) => routes.push(route));

  const topicNav = readFileSync(resolve(root, 'src/data/blogTopics.ts'), 'utf8');
  const topicBlock = topicNav.match(/export const blogTopicNav = \[([\s\S]*?)\];/);
  if (!topicBlock) throw new Error('[prerender] blogTopicNav is missing');
  [...topicBlock[1].matchAll(/slug: "([^"]+)"/g)].forEach((match) => routes.push(`/blog/topic/${match[1]}`));

  // State-level shipping landing pages, one per AU state/territory. Auto-
  // discovered from src/data/shippingStates.ts so adding a new entry there
  // automatically gets the page prerendered.
  const stateSlugs = [...new Set(extractObjectKeys(resolve(root, 'src/data/shippingStates.ts')))];
  stateSlugs.forEach((slug) => routes.push(`/shipping-to/${slug}`));

  // City-level shipping landing pages: capital cities + major regional
  // hubs. Same /shipping-to/ route, lookup in ShippingStatePage resolves
  // cities first then states. Auto-discovered from shippingCities.ts.
  const citySlugs = [...new Set(extractObjectKeys(resolve(root, 'src/data/shippingCities.ts')))];
  citySlugs.forEach((slug) => routes.push(`/shipping-to/${slug}`));

  SERVICE_ROUTES.forEach(([cat, svc]) => routes.push(`/services/${cat}/${svc}`));

  const collectionHandles = await fetchShopifyHandles('collections');
  const missingRequiredCollections = PUBLIC_COLLECTION_HANDLES.filter((handle) => !collectionHandles.includes(handle));
  if (missingRequiredCollections.length > 0) {
    throw new Error(`[prerender] Required Shopify collections are missing: ${missingRequiredCollections.join(', ')}`);
  }
  collectionHandles.forEach((h) => routes.push(`/collections/${h}`));

  const productHandles = excludeRetiredProductHandles(await fetchShopifyHandles('products'));
  const missingRequiredProducts = REQUIRED_CATALOGUE_PRODUCTS
    .map((product) => product.handle)
    .filter((handle) => !productHandles.includes(handle));
  if (missingRequiredProducts.length > 0) {
    throw new Error(`[prerender] Required catalogue products are missing: ${missingRequiredProducts.join(', ')}`);
  }
  const missingChristmasProducts = CHRISTMAS_PRODUCTS
    .map((product) => product.handle)
    .filter((handle) => !productHandles.includes(handle));
  if (missingChristmasProducts.length > 0) {
    console.warn(`[prerender] Seasonal Christmas packs are missing: ${missingChristmasProducts.join(', ')}`);
  }
  productHandles.forEach((h) => routes.push(`/products/${h}`));

  const publicRoutes = [...new Set(routes)].filter((route) =>
    isIndexableRoute(route) || PRERENDER_ONLY_ROUTES.has(route) || route.startsWith('/emails/'));
  console.log(`[prerender] Collected ${publicRoutes.length} routes for prerendering`);
  return publicRoutes;
}

// Allow running standalone for debugging
if (process.argv[1] && process.argv[1].includes('collect-prerender-routes')) {
  collectRoutes().then((routes) => {
    routes.forEach((r) => console.log(r));
  });
}
