import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const netlifyToml = readFileSync(resolve(root, 'netlify.toml'), 'utf8');
const redirects = readFileSync(resolve(root, 'public/_redirects'), 'utf8');
const sitemap = readFileSync(resolve(root, 'public/sitemap.xml'), 'utf8');

const christmasHandles = ['christmas-packs', 'pure-christmas-packs-2025'];
const shopHandles = [
  'pure-finest-volumizing-powder',
  'glow-go-tote',
  'goodbye-frizz-quad',
  'mother-s-day-pamper-pack',
  'juuce-duo-gift-packs',
  'colour-pop-lucky-dip-hair-accessory-bags',
  'juuce-smooth-protect-duo',
  'juuce-christmas-tote-pack-hydrate',
];

const tomlRedirect = (from, to) =>
  new RegExp(`from = "${from}"\\s+to = "${to}"\\s+status = 301\\s+force = true`, 'm');

describe('removed product redirects', () => {
  it.each(christmasHandles)('sends %s to gift sets with and without a trailing slash', (handle) => {
    for (const from of [`/products/${handle}`, `/products/${handle}/`]) {
      expect(netlifyToml).toMatch(tomlRedirect(from, '/collections/haircare-bundles-gift-sets/'));
      expect(redirects).toContain(`${from}  /collections/haircare-bundles-gift-sets/  301!`);
    }
    expect(sitemap).not.toContain(`/products/${handle}/`);
  });

  it.each(shopHandles)('sends %s to Shop with and without a trailing slash', (handle) => {
    for (const from of [`/products/${handle}`, `/products/${handle}/`]) {
      expect(netlifyToml).toMatch(tomlRedirect(from, '/collections/'));
      expect(redirects).toContain(`${from}  /collections/  301!`);
    }
    expect(sitemap).not.toContain(`/products/${handle}/`);
  });
});
