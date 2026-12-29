import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const netlifyToml = readFileSync(resolve(root, 'netlify.toml'), 'utf8');
const redirects = readFileSync(resolve(root, 'public/_redirects'), 'utf8');
const sitemap = readFileSync(resolve(root, 'public/sitemap.xml'), 'utf8');

const deadProducts = [
  ['perfect-pony-duo', '/collections/the-perfect-pony-hair/'],
  ['aromaganic-blondie-hair-strong-anti-yellow-shampoo', '/collections/aromaganic/'],
  ['aromaganic-blondie-hair-strong-anti-yellow-conditioner', '/collections/aromaganic/'],
];

const tomlRedirect = (from, to) =>
  new RegExp(`from = "${from}"\\s+to = "${to}"\\s+status = 301\\s+force = true`, 'm');

describe('dead product redirects', () => {
  it.each(deadProducts)('sends %s to %s with and without a trailing slash', (handle, to) => {
    for (const from of [`/products/${handle}`, `/products/${handle}/`]) {
      expect(netlifyToml).toMatch(tomlRedirect(from, to));
      expect(redirects).toContain(`${from}  ${to}  301!`);
    }
    expect(sitemap).not.toContain(`/products/${handle}/`);
  });
});
