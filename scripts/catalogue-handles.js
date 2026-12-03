import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const OMITTED_CATALOGUE_PATH = resolve(
  root,
  'node_modules/.cache/hairpinns/omitted-catalogue-routes.json',
);

const normaliseRoute = (route) => {
  const value = String(route || '').replace(/\/$/, '');
  return value || '/';
};

const ABSOLUTE_PRODUCT_HANDLE = /https?:\/\/(?:www\.)?hairpinns\.com\/products\/([a-z0-9_-]+)/g;
const RELATIVE_PRODUCT_HANDLE = /(?:^|["'`(\s])\/products\/([a-z0-9_-]+)/g;

export function productHandlesInText(source) {
  const handles = new Set();
  for (const match of String(source).matchAll(ABSOLUTE_PRODUCT_HANDLE)) handles.add(match[1]);
  for (const match of String(source).matchAll(RELATIVE_PRODUCT_HANDLE)) handles.add(match[1]);
  return [...handles];
}

function sourceFiles(directory, files = []) {
  if (!existsSync(directory)) return files;
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) sourceFiles(path, files);
    else if (/\.(?:tsx?|jsx?|mjs)$/.test(entry) && !/\.test\./.test(entry)) files.push(path);
  }
  return files;
}

/** Product handles written into site source, including content links. */
export function productHandlesReferencedInSource(sourceRoot = resolve(root, 'src')) {
  const handles = new Set();
  for (const file of sourceFiles(sourceRoot)) {
    for (const handle of productHandlesInText(readFileSync(file, 'utf8'))) handles.add(handle);
  }
  return [...handles];
}

/** Committed handles that the Storefront API did not return. */
export function missingCommittedHandles(committedHandles, returnedHandles) {
  const returned = new Set(returnedHandles);
  return [...new Set(committedHandles.filter((handle) => handle && !returned.has(handle)))];
}

export function omittedCatalogueRoute(kind, handle) {
  return kind === 'collection' ? `/collections/${handle}` : `/products/${handle}`;
}

export function warnMissingCommittedHandles(scope, kind, handles) {
  for (const handle of handles) {
    console.warn(`[${scope}] Warning: committed ${kind} "${handle}" was not returned by the Storefront API. Leaving it out of sitemap.xml and building the unavailable noindex page.`);
  }
}

export function recordOmittedCatalogueRoutes(routes, { replace = false } = {}) {
  mkdirSync(dirname(OMITTED_CATALOGUE_PATH), { recursive: true });
  const incoming = routes.map(normaliseRoute);
  const next = replace ? incoming : [...readOmittedCatalogueRoutes(), ...incoming];
  writeFileSync(OMITTED_CATALOGUE_PATH, `${JSON.stringify([...new Set(next)])}\n`);
}

export function readOmittedCatalogueRoutes() {
  if (!existsSync(OMITTED_CATALOGUE_PATH)) return [];
  try {
    const parsed = JSON.parse(readFileSync(OMITTED_CATALOGUE_PATH, 'utf8'));
    return Array.isArray(parsed) ? parsed.map(normaliseRoute) : [];
  } catch {
    return [];
  }
}

export function isOmittedCatalogueRoute(route, omittedRoutes = readOmittedCatalogueRoutes()) {
  const normalised = normaliseRoute(route);
  return omittedRoutes.some((item) => normaliseRoute(item) === normalised);
}

/**
 * A product or collection the Storefront API returned must not be published
 * noindex. A committed handle the API did not return is the unavailable page.
 */
export function indexableCommerceNoindexIssue(route, noIndex, omittedRoutes = []) {
  if (!noIndex) return null;
  const normalised = normaliseRoute(route);
  if (normalised === '/collections/jenas-daily-trio') return null;
  if (isOmittedCatalogueRoute(normalised, omittedRoutes)) return null;
  if (/^\/products\/[^/]+$/.test(normalised)) return 'published product is noindex';
  if (/^\/collections\/[^/]+$/.test(normalised)) return 'published collection is noindex';
  return null;
}
