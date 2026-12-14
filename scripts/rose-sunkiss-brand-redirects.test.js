import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const netlifyToml = readFileSync(resolve(root, 'netlify.toml'), 'utf8');
const islandVibes = '/collections/island-vibes-tanning/';

const forcedRedirect = (from) => {
  const escapedFrom = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(
    `from = "${escapedFrom}"\\s+to = "${islandVibes.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+status = 301\\s+force = true`,
    'm',
  );
};

describe('Rose Sunkiss brand redirects', () => {
  it('sends guessed Rose Sunkiss brand URLs to the Island Vibes collection', () => {
    for (const from of [
      '/collections/rose-sunkiss',
      '/collections/rose-sunkiss/',
      '/collections/rose-sun-kiss',
      '/collections/rose-sun-kiss/',
      '/brands/rose-sunkiss',
      '/brands/rose-sunkiss/',
      '/brands/rose-sun-kiss',
      '/brands/rose-sun-kiss/',
    ]) {
      expect(netlifyToml).toMatch(forcedRedirect(from));
    }
  });
});
