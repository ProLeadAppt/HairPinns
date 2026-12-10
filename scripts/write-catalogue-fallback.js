import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseCommittedCatalogueSnapshot } from './catalogue-snapshot.js';

const domain = process.env.VITE_SHOPIFY_MYSHOPIFY_DOMAIN || process.env.SHOPIFY_MYSHOPIFY_DOMAIN || 'femtat-zu.myshopify.com';

async function fetchJson(path) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(`https://${domain}${path}`);
      if (response.status === 404) return null;
      if (response.ok) return response.json();
      lastError = new Error(`HTTP ${response.status}`);
      if (response.status !== 429 && response.status < 500) throw lastError;
    } catch (error) {
      lastError = error;
      if (error instanceof Error && /^HTTP 4/.test(error.message) && !error.message.includes('429')) throw error;
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 300 * attempt));
  }
  throw lastError instanceof Error ? lastError : new Error(`Failed to fetch ${path}`);
}

async function mapPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current]);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, run));
  return results;
}

export async function writeCatalogueFallback(root) {
  const snapshotPath = resolve(root, 'public', 'sitemap.xml');
  const catalogue = parseCommittedCatalogueSnapshot(readFileSync(snapshotPath, 'utf8'));
  const productHandles = [...new Set(catalogue.products.map((product) => product.handle))];
  const collectionHandles = [...new Set(catalogue.collections.map((collection) => collection.handle))];

  const products = {};
  const missingProducts = [];
  await mapPool(productHandles, 4, async (handle) => {
    const product = await fetchJson(`/products/${encodeURIComponent(handle)}.js`);
    if (!product) {
      missingProducts.push(handle);
      return;
    }
    products[handle] = product;
  });

  const collections = {};
  await mapPool(collectionHandles, 4, async (handle) => {
    const meta = await fetchJson(`/collections/${encodeURIComponent(handle)}.json`);
    if (!meta?.collection) return;
    const collectionProducts = [];
    for (let page = 1; page <= 20; page += 1) {
      const payload = await fetchJson(`/collections/${encodeURIComponent(handle)}/products.json?limit=250&page=${page}`);
      const batch = Array.isArray(payload?.products) ? payload.products : [];
      collectionProducts.push(...batch.filter((product) => productHandles.includes(product.handle)));
      if (batch.length < 250) break;
    }
    collections[handle] = { collection: meta.collection, products: collectionProducts };
  });

  const outputPath = resolve(root, 'public', 'catalogue-fallback.json');
  writeFileSync(outputPath, JSON.stringify({ products, collections }));
  console.warn(`[sitemap] Wrote public catalogue fallback for ${Object.keys(products).length} products and ${Object.keys(collections).length} collections.`);
  if (missingProducts.length > 0) {
    console.warn(`[sitemap] Public catalogue has no page for: ${missingProducts.join(', ')}`);
  }
}

export function removeCatalogueFallback(root) {
  rmSync(resolve(root, 'public', 'catalogue-fallback.json'), { force: true });
}
