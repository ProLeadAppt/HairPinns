/**
 * Generate sitemap.xml at build time
 * Includes: static pages, location/area pages, blog posts, Shopify products & collections
 * Run before build: npm run generate-sitemap (or as prebuild)
 */
import { writeFileSync, existsSync, readFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { SERVICE_ROUTES } from './service-routes.js';
import {
  normaliseLastmod,
  parseBlogFreshness,
  parseBlogPostFreshness,
  parseLocationSlugs,
  renderSitemapUrl,
} from './sitemap-utils.js';
import { isIndexableRoute } from './route-policy.js';
import { isRetiredProductHandle, RETIRED_PRODUCT_HANDLES } from './retired-products.js';
import { writeShopifyRouteCache } from './shopify-route-cache.js';
import { collectShopifyConnection } from './shopify-pagination.js';
import { reportOnlineStoreParity } from './shopify-catalog-parity.js';
import {
  productsMissingPublicCollection,
  renderUncategorisedProductsModule,
} from './uncategorised-products.js';
import {
  CHRISTMAS_PRODUCTS,
  isPublicCollectionHandle,
  PUBLIC_COLLECTION_HANDLES,
  REQUIRED_CATALOGUE_PRODUCTS,
} from '../src/config/commerceNavigation.data.js';
import {
  assertCommittedCatalogue,
  missingStorefrontTokenWarning,
  parseCommittedCatalogueSnapshot,
  readStorefrontToken,
} from './catalogue-snapshot.js';
import { removeCatalogueFallback, writeCatalogueFallback } from './write-catalogue-fallback.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

/**
 * Get the most recent commit date for a tracked file. If Git cannot prove a
 * date, omit lastmod rather than claiming the build date as content freshness.
 */
function gitLastMod(relativePath) {
  try {
    const result = execSync(
      `git log -1 --format=%cd --date=short -- "${relativePath}"`,
      { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    ).trim();
    return normaliseLastmod(result);
  } catch {
    return undefined;
  }
}

// Load .env if present (for local builds)
if (existsSync(resolve(root, '.env'))) {
  const { readFileSync } = await import('fs');
  const env = readFileSync(resolve(root, '.env'), 'utf8');
  env.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match && !process.env[match[1].trim()]) {
      const val = match[2].trim().replace(/^["']|["']$/g, '');
      process.env[match[1].trim()] = val;
    }
  });
}

const BASE = 'https://hairpinns.com';

function canonicalSiteUrl(value) {
  const parsed = new URL(value, `${BASE}/`);
  parsed.search = '';
  parsed.hash = '';
  const lastSegment = parsed.pathname.split('/').filter(Boolean).at(-1) || '';
  const isStaticFile = /\.[a-z0-9]{2,8}$/i.test(lastSegment);
  if (!isStaticFile && !parsed.pathname.endsWith('/')) parsed.pathname += '/';
  return parsed.toString();
}

function catalogueProductHandles(products) {
  return new Set(products.map((product) => product.handle));
}

function assertRequiredCatalogueProducts(products, scope) {
  const handles = catalogueProductHandles(products);
  const missingRequired = REQUIRED_CATALOGUE_PRODUCTS
    .map((product) => product.handle)
    .filter((handle) => !handles.has(handle));
  if (missingRequired.length > 0) {
    throw new Error(`[${scope}] Required catalogue products are missing: ${missingRequired.join(', ')}`);
  }
  const missingChristmasProducts = CHRISTMAS_PRODUCTS
    .map((product) => product.handle)
    .filter((handle) => !handles.has(handle));
  if (missingChristmasProducts.length > 0) {
    console.warn(`[${scope}] Seasonal Christmas packs are missing: ${missingChristmasProducts.join(', ')}`);
  }
}

function url(loc, changefreq = 'weekly', priority = 0.8, lastmod, images = []) {
  return { loc: canonicalSiteUrl(loc), changefreq, priority, lastmod: normaliseLastmod(lastmod), images };
}

let snapshotCatalogue;

function committedCatalogue() {
  if (snapshotCatalogue) return snapshotCatalogue;
  const snapshotPath = resolve(root, 'public', 'sitemap.xml');
  if (!existsSync(snapshotPath)) {
    throw new Error('[sitemap] Missing Shopify Storefront token and committed catalogue snapshot public/sitemap.xml');
  }
  console.warn(missingStorefrontTokenWarning('sitemap'));
  console.warn('[sitemap] Collection membership was not refreshed from Shopify. Keeping the committed uncategorised product list.');
  snapshotCatalogue = assertCommittedCatalogue(parseCommittedCatalogueSnapshot(readFileSync(snapshotPath, 'utf8')));
  return snapshotCatalogue;
}

async function fetchShopify(query, variables = {}) {
  const domain = process.env.VITE_SHOPIFY_MYSHOPIFY_DOMAIN || process.env.SHOPIFY_MYSHOPIFY_DOMAIN || 'femtat-zu.myshopify.com';
  const token = readStorefrontToken();
  const version = process.env.VITE_SF_API_VERSION || process.env.SF_API_VERSION || '2026-07';
  if (!token) throw new Error('[sitemap] Missing Shopify Storefront token');
  const endpoint = `https://${domain}/api/${version}/graphql.json`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': token,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`[sitemap] Shopify request failed with HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors) {
    throw new Error(`[sitemap] Shopify API errors: ${json.errors.map((error) => error.message).join('; ')}`);
  }
  return json.data;
}

async function getShopifyProducts() {
  if (!readStorefrontToken()) {
    const products = committedCatalogue().products.filter((product) => !isRetiredProductHandle(product.handle));
    if (products.length === 0) throw new Error('[sitemap] Shopify returned no products; refusing an incomplete sitemap');
    assertRequiredCatalogueProducts(products, 'sitemap');
    return products;
  }

  // Fetch handle + title + first 5 images per product so we can embed
  // <image:image> entries in the sitemap. Google uses these for Image
  // search discovery and faster indexing of product photos.
  const query = `
    query sitemapProducts($after: String) { products(first: 100, after: $after) {
      edges { node {
        handle
        title
        updatedAt
        collections(first: 50) {
          edges { node { handle } }
        }
        images(first: 5) {
          edges { node { url altText } }
        }
      }}
      pageInfo { hasNextPage endCursor }
    }}
  `;
  const nodes = await collectShopifyConnection(
    async (after) => (await fetchShopify(query, { after }))?.products,
    'products',
  );
  const products = nodes.map((node) => ({
    handle: node.handle,
    title: node.title,
    updatedAt: node.updatedAt,
    collections: (node.collections?.edges || []).map((edge) => edge.node?.handle).filter(Boolean),
    images: (node.images?.edges || [])
      .map((ie) => ({ url: ie.node.url, altText: ie.node.altText || node.title }))
      .filter((img) => img.url),
  })).filter((p) => p.handle);
  // Cross-check the public Online Store catalogue so products that 404 on
  // hairpinns.com (visible in products.json but not the Storefront API) are
  // reported at build time instead of disappearing from the sitemap silently.
  const domain = process.env.VITE_SHOPIFY_MYSHOPIFY_DOMAIN || 'femtat-zu.myshopify.com';
  await reportOnlineStoreParity({
    domain,
    storefrontHandles: products.map((product) => product.handle),
    retiredHandles: [...RETIRED_PRODUCT_HANDLES],
  });
  const indexableProducts = products.filter((p) => !isRetiredProductHandle(p.handle));
  if (indexableProducts.length === 0) throw new Error('[sitemap] Shopify returned no products; refusing an incomplete sitemap');
  assertRequiredCatalogueProducts(indexableProducts, 'sitemap');
  const uncategorised = productsMissingPublicCollection(indexableProducts, isPublicCollectionHandle);
  const uncategorisedPath = resolve(root, 'src/data/uncategorisedProducts.generated.js');
  writeFileSync(uncategorisedPath, renderUncategorisedProductsModule(uncategorised), 'utf8');
  if (uncategorised.length > 0) {
    console.warn(`[sitemap] ${uncategorised.length} Storefront product(s) are not in a public collection. The HTML sitemap links them so they are not orphan routes: ${uncategorised.map((product) => product.handle).join(', ')}`);
  }
  return indexableProducts;
}

async function getShopifyCollections() {
  if (!readStorefrontToken()) {
    const collections = committedCatalogue().collections
      .filter((entry) => entry.handle && isPublicCollectionHandle(entry.handle));
    if (collections.length === 0) throw new Error('[sitemap] Shopify returned no collections; refusing an incomplete sitemap');
    const missingRequiredCollections = PUBLIC_COLLECTION_HANDLES
      .filter((handle) => !collections.some((collection) => collection.handle === handle));
    if (missingRequiredCollections.length > 0) {
      throw new Error(`[sitemap] Required Shopify collections are missing: ${missingRequiredCollections.join(', ')}`);
    }
    return collections;
  }

  const query = `
    query sitemapCollections($after: String) { collections(first: 100, after: $after) {
      edges { node { handle updatedAt } }
      pageInfo { hasNextPage endCursor }
    }}
  `;
  const nodes = await collectShopifyConnection(
    async (after) => (await fetchShopify(query, { after }))?.collections,
    'collections',
  );
  const collections = nodes
    .map((node) => ({ handle: node.handle, updatedAt: node.updatedAt }))
    .filter((entry) => entry.handle && isPublicCollectionHandle(entry.handle));
  if (collections.length === 0) throw new Error('[sitemap] Shopify returned no collections; refusing an incomplete sitemap');
  const missingRequiredCollections = PUBLIC_COLLECTION_HANDLES
    .filter((handle) => !collections.some((collection) => collection.handle === handle));
  if (missingRequiredCollections.length > 0) {
    throw new Error(`[sitemap] Required Shopify collections are missing: ${missingRequiredCollections.join(', ')}`);
  }
  return collections;
}

async function getShopifyUpdates(blogHandle = 'updates') {
  if (!readStorefrontToken()) {
    const snapshot = committedCatalogue();
    return blogHandle === 'blogs' ? snapshot.blogArticles : snapshot.updates;
  }

  const query = `
    query sitemapUpdates($after: String, $blogHandle: String!) {
      blog(handle: $blogHandle) {
        articles(first: 100, after: $after, sortKey: PUBLISHED_AT, reverse: true) {
          edges { node { handle publishedAt } }
          pageInfo { hasNextPage endCursor }
        }
      }
    }
  `;
  const firstPage = await fetchShopify(query, { after: null, blogHandle });
  if (!firstPage?.blog) throw new Error('[sitemap] Required Shopify blog "updates" is missing');

  const nodes = await collectShopifyConnection(async (after) => {
    if (after === null) return firstPage.blog.articles;
    return (await fetchShopify(query, { after, blogHandle }))?.blog?.articles;
  }, 'updates', { allowEmpty: true });

  return nodes
    .filter((article) => blogHandle !== 'blogs' || Date.parse(article.publishedAt) >= Date.parse('2026-09-12T00:00:00Z'))
    .map((article) => ({ handle: article.handle, publishedAt: article.publishedAt }))
    .filter((article) => article.handle);
}

async function main() {
  if (readStorefrontToken()) removeCatalogueFallback(root);
  else await writeCatalogueFallback(root);

  const urls = [];

  // Lastmod from git for static page files
  const idxMod = gitLastMod('src/pages/Index.tsx');
  const svcMod = gitLastMod('src/pages/Services.tsx');
  const aboutMod = gitLastMod('src/pages/About.tsx');
  const bookMod = gitLastMod('src/pages/Booking.tsx');
  const contactMod = gitLastMod('src/pages/Contact.tsx');
  const colMod = gitLastMod('src/pages/Collections.tsx');
  const blogIdxMod = gitLastMod('src/pages/Blog.tsx');
  const updatesIdxMod = gitLastMod('src/pages/Updates.tsx');
  const areasIdxMod = gitLastMod('src/pages/AreasIndex.tsx');
  const faqMod = gitLastMod('src/pages/FAQ.tsx');
  const glossaryMod = gitLastMod('src/pages/Glossary.tsx');
  const sitemapMod = gitLastMod('src/pages/Sitemap.tsx');
  const shippingPolicyMod = gitLastMod('src/pages/Shipping.tsx');
  const returnsPolicyMod = gitLastMod('src/pages/Returns.tsx');
  const privacyMod = gitLastMod('src/pages/Privacy.tsx');
  const termsMod = gitLastMod('src/pages/Terms.tsx');

  // Core pages
  urls.push(url(BASE, 'weekly', 1.0, idxMod));
  urls.push(url(`${BASE}/services`, 'weekly', 0.9, svcMod));
  urls.push(url(`${BASE}/straight-up-smoothing`, 'weekly', 0.9, gitLastMod('src/pages/StraightUpSmoothing.tsx')));
  urls.push(url(`${BASE}/about`, 'monthly', 0.8, aboutMod));
  urls.push(url(`${BASE}/booking`, 'weekly', 0.9, bookMod));
  urls.push(url(`${BASE}/contact`, 'monthly', 0.8, contactMod));
  urls.push(url(`${BASE}/collections`, 'weekly', 0.9, colMod));
  const backToSchoolLive = Date.now() >= Date.parse('2027-01-05T00:00:00+11:00');
  const backToSchoolPreviewBuild = process.env.CONTEXT === 'deploy-preview' || process.env.CONTEXT === 'branch-deploy';
  if (backToSchoolLive || backToSchoolPreviewBuild) {
    urls.push(url(`${BASE}/back-to-school`, 'weekly', 0.7, gitLastMod('src/pages/BackToSchool.tsx')));
  }
  urls.push(url(`${BASE}/blog`, 'weekly', 0.8, blogIdxMod));
  const topicNav = readFileSync(resolve(root, 'src/data/blogTopics.ts'), 'utf8');
  const topicBlock = topicNav.match(/export const blogTopicNav = \[([\s\S]*?)\];/);
  if (!topicBlock) throw new Error('[sitemap] blogTopicNav is missing');
  const topicMod = gitLastMod('src/data/blogTopics.ts');
  [...topicBlock[1].matchAll(/slug: "([^"]+)"/g)].forEach((match) => {
    urls.push(url(`${BASE}/blog/topic/${match[1]}`, 'weekly', 0.7, topicMod));
  });
  urls.push(url(`${BASE}/updates`, 'weekly', 0.6, updatesIdxMod));
  urls.push(url(`${BASE}/emails`, 'weekly', 0.6, gitLastMod('src/pages/EmailsIndex.tsx') || gitLastMod('src/data/emails/catalog.json')));
  const emailCatalog = JSON.parse(readFileSync(resolve(root, 'src/data/emails/catalog.json'), 'utf8'));
  emailCatalog
    .filter((entry) => entry.sent === true)
    .forEach((entry) => {
      urls.push(url(`${BASE}/emails/${entry.slug}`, 'monthly', 0.55, entry.date));
    });

  const updateEntries = await getShopifyUpdates();
  updateEntries.forEach((entry) => {
    urls.push(url(`${BASE}/updates/${entry.handle}`, 'monthly', 0.55, entry.publishedAt));
  });

  urls.push(url(`${BASE}/areas`, 'monthly', 0.9, areasIdxMod));
  urls.push(url(`${BASE}/sitemap`, 'monthly', 0.5, sitemapMod));
  urls.push(url(`${BASE}/faq`, 'monthly', 0.8, faqMod));
  urls.push(url(`${BASE}/glossary`, 'monthly', 0.8, glossaryMod));

  // Service detail pages - high local intent, must be indexed.
  // Sourced from scripts/service-routes.js (shared with prerender script).
  const svcMod2 = gitLastMod('src/data/serviceDetails.ts');
  SERVICE_ROUTES.forEach(([cat, svc]) => {
    urls.push(url(`${BASE}/services/${cat}/${svc}`, 'monthly', 0.8, svcMod2));
  });

  // Collections come from live Shopify. Incomplete API responses fail the build.
  const collectionEntries = await getShopifyCollections();
  const collectionFreshness = new Map(
    collectionEntries.map((entry) => [entry.handle, entry.updatedAt]),
  );
  collectionFreshness.forEach((updatedAt, handle) => {
    urls.push(url(`${BASE}/collections/${handle}`, 'weekly', 0.8, updatedAt));
  });

  // Products from Shopify: fetch handles + images so each <url> in the
  // sitemap can carry up to 5 <image:image> entries. Google Image search
  // reads these for product photo indexing.
  const productEntries = await getShopifyProducts();
  // Seed the route cache from the same authoritative inventory used for this
  // sitemap. Later build stages must not reuse a previous deploy's handles and
  // publish AI discovery URLs that are absent from the current sitemap.
  writeShopifyRouteCache({
    collections: collectionEntries.map((entry) => entry.handle),
    products: productEntries.map((entry) => entry.handle),
  });
  productEntries.forEach((p) => {
    urls.push(url(`${BASE}/products/${p.handle}`, 'weekly', 0.8, p.updatedAt, p.images));
  });

  // Location pages (areas) - read from source
  const locPath = resolve(root, 'src/data/locationPages.ts');
  const locContent = existsSync(locPath) ? readFileSync(locPath, 'utf8') : '';
  const locMod = gitLastMod('src/data/locationPages.ts');
  const areaSlugs = parseLocationSlugs(locContent);
  areaSlugs.forEach((slug) => {
    urls.push(url(`${BASE}/areas/${slug}`, 'monthly', 0.7, locMod));
  });

  // /near/<slug> routes are deprecated: they 301 to /areas/<slug>-<postcode>
  // via netlify.toml. The route still renders locally so the suburbPages.ts
  // data is preserved for future migration, but we no longer surface these
  // URLs to crawlers.

  // Blog posts. Post files win over the listing summary so lastmod can use
  // an updatedDate that already exists on the article. Do not invent one.
  const blogPath = resolve(root, 'src/data/blogSummaries.ts');
  const blogContent = existsSync(blogPath) ? readFileSync(blogPath, 'utf8') : '';
  const blogBySlug = new Map(parseBlogFreshness(blogContent).map((entry) => [entry.slug, entry]));
  const blogPostDir = resolve(root, 'src/data/blog-posts');
  if (existsSync(blogPostDir)) {
    for (const name of readdirSync(blogPostDir)) {
      if (!name.endsWith('.tsx')) continue;
      const parsed = parseBlogPostFreshness(readFileSync(resolve(blogPostDir, name), 'utf8'));
      if (parsed?.slug) blogBySlug.set(parsed.slug, parsed);
    }
  }
  const blogEntries = [...blogBySlug.values()];
  blogEntries.filter(({ slug }) => isIndexableRoute(`/blog/${slug}`)).forEach(({ slug, lastmod }) => {
    urls.push(url(`${BASE}/blog/${slug}`, 'monthly', 0.6, lastmod));
  });
  const existingBlogSlugs = new Set(blogEntries.map(({ slug }) => slug));
  const shopifyBlogArticles = await getShopifyUpdates('blogs');
  shopifyBlogArticles.filter(({ handle }) => !existingBlogSlugs.has(handle) && isIndexableRoute(`/blog/${handle}`))
    .forEach(({ handle, publishedAt }) => urls.push(url(`${BASE}/blog/${handle}`, 'monthly', 0.6, publishedAt)));

  // State-by-state shipping landing pages, one per AU state/territory.
  // Source of truth: src/data/shippingStates.ts. High priority because
  // these are the entry points for "hair products delivered to <state>"
  // intent across the whole AU market.
  const statePath = resolve(root, 'src/data/shippingStates.ts');
  const stateContent = existsSync(statePath) ? readFileSync(statePath, 'utf8') : '';
  const stateMod = gitLastMod('src/data/shippingStates.ts');
  const stateSlugs = [...(stateContent.match(/"([a-z0-9-]+)":\s*\{\s*slug:/g) || [])].map((m) => m.replace(/"([a-z0-9-]+)":\s*\{\s*slug:/, '$1'));
  [...new Set(stateSlugs)].filter((s) => s.length > 1).forEach((slug) => {
    urls.push(url(`${BASE}/shipping-to/${slug}`, 'monthly', 0.8, stateMod));
  });

  // City-level shipping landing pages: capital cities + major regional
  // hubs. Higher priority than state pages (0.85) because city slugs
  // capture higher-intent queries like "QIQI delivery Melbourne". Same
  // /shipping-to/ route, lookup in the page component resolves cities first.
  const cityPath = resolve(root, 'src/data/shippingCities.ts');
  const cityContent = existsSync(cityPath) ? readFileSync(cityPath, 'utf8') : '';
  const cityMod = gitLastMod('src/data/shippingCities.ts');
  const citySlugs = [...(cityContent.match(/"?([a-z0-9-]+)"?:\s*\{\s*slug:/g) || [])].map((m) => m.replace(/"?([a-z0-9-]+)"?:\s*\{\s*slug:/, '$1'));
  [...new Set(citySlugs)].filter((s) => s.length > 1).forEach((slug) => {
    urls.push(url(`${BASE}/shipping-to/${slug}`, 'monthly', 0.85, cityMod));
  });

  // Policy pages
  urls.push(url(`${BASE}/policies/shipping`, 'monthly', 0.4, shippingPolicyMod));
  urls.push(url(`${BASE}/policies/returns`, 'monthly', 0.4, returnsPolicyMod));
  urls.push(url(`${BASE}/privacy`, 'yearly', 0.3, privacyMod));
  urls.push(url(`${BASE}/terms`, 'yearly', 0.3, termsMod));


  // Generate XML. Includes the Google image extension namespace so each
  // product <url> can carry up to 5 <image:image> entries, helping Google
  // Image indexing of product photos. Sitemap protocol allows up to 1000
  // images per URL; we cap at 5 to keep file size sane.
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
${urls.map(renderSitemapUrl).join('\n')}
</urlset>`;

  const outPath = resolve(root, 'public', 'sitemap.xml');
  writeFileSync(outPath, xml, 'utf8');
  const imageCount = urls.reduce((n, u) => n + (u.images?.length || 0), 0);
  console.log(`[sitemap] Generated ${urls.length} URLs (${imageCount} product images) → public/sitemap.xml`);
}

main().catch((err) => {
  console.error('[sitemap] Error:', err);
  process.exit(1);
});
