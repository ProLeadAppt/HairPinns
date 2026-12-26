import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const netlifyToml = readFileSync(resolve(root, 'netlify.toml'), 'utf8');
const redirects = readFileSync(resolve(root, 'public/_redirects'), 'utf8');
const tools = '/collections/hair-tools-brushes/';

const forcedRedirect = (from) => {
  const escapedFrom = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(
    `from = "${escapedFrom}"\\s+to = "${tools.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s+status = 301\\s+force = true`,
    'm',
  );
};

describe('Silver Bullet collection redirects', () => {
  it('sends guessed Silver Bullet collection URLs to Tools and Brushes', () => {
    for (const from of ['/collections/silver-bullet', '/collections/silver-bullet/']) {
      expect(netlifyToml).toMatch(forcedRedirect(from));
      expect(redirects).toContain(`${from}  ${tools}  301!`);
    }
  });
});
