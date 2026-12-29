import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isPublicCollectionHandle } from '../src/config/commerceNavigation.data.js';

const emailCatalog = JSON.parse(
  readFileSync(resolve(dirname(fileURLToPath(import.meta.url)), '../src/data/emails/catalog.json'), 'utf8'),
);
const UNSENT_EMAIL_ROUTES = new Set(
  emailCatalog
    .filter((entry) => entry.sent !== true)
    .flatMap((entry) => [`/emails/${entry.slug}`, `/emails/${entry.slug}/`]),
);

export const RETIRED_BLOG_SLUGS = new Set([
  'christmas-gift-packs-at-hair-pinns',
]);

export const NON_INDEXABLE_ROUTES = new Set([
  '/404',
  '/search',
]);

export const isIndexableRoute = (route) => {
  if (NON_INDEXABLE_ROUTES.has(route)) return false;
  if (route.startsWith('/blog/')) {
    return !RETIRED_BLOG_SLUGS.has(route.slice('/blog/'.length));
  }
  if (UNSENT_EMAIL_ROUTES.has(route)) return false;
  if (route === '/collections/' || route === '/collections') return true;
  if (route.startsWith('/collections/')) {
    return isPublicCollectionHandle(route.slice('/collections/'.length).replace(/\/$/, ''));
  }
  return true;
};
