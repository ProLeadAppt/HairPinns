import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INDEXNOW_KEY, INDEXNOW_KEY_LOCATION } from '../shared/indexnow.js';
import { extractSitemapEntries, selectSubmissionUrls, urlsForChangedFiles } from './indexnow-urls.js';
import { submitIndexNow } from './submit-indexnow.js';

const xml = `
<urlset>
  <url><loc>https://hairpinns.com/blog/older/</loc><lastmod>2026-04-19</lastmod></url>
  <url><loc>https://hairpinns.com/blog/best-shampoo-colour-treated-hair-australia/</loc><lastmod>2026-12-12</lastmod></url>
  <url><loc>https://hairpinns.com/booking/</loc><lastmod>2026-11-01</lastmod></url>
</urlset>
`;

describe('IndexNow changed URL selection', () => {
  it('keeps the live key aligned with the public key file', () => {
    const file = readFileSync('public/index-now-47c88da6-45b8-45df-af0e-5104971be587.txt', 'utf8').trim();
    expect(file).toBe(INDEXNOW_KEY);
    expect(INDEXNOW_KEY).toContain('47c88da6-45b8-45df-af0e-5104971be587');
    expect(INDEXNOW_KEY_LOCATION).toBe(`https://hairpinns.com/${INDEXNOW_KEY}.txt`);
    const consumers = [
      readFileSync('scripts/submit-indexnow.js', 'utf8'),
      readFileSync('scripts/indexnow-submit.mjs', 'utf8'),
      readFileSync('netlify/functions/indexnow.js', 'utf8'),
    ];
    for (const source of consumers) {
      expect(source).toContain('shared/indexnow.js');
      expect(source).not.toContain('47c88da6-45b8-45df-af0e-5104971be587');
    }
  });

  it('selects lastmod matches and git mapped blog URLs, never the full list', () => {
    const entries = extractSitemapEntries(xml);
    expect(selectSubmissionUrls(entries, { changedOnly: true, since: '2026-12-01' })).toEqual([
      'https://hairpinns.com/blog/best-shampoo-colour-treated-hair-australia/',
    ]);
    const changedLocs = urlsForChangedFiles([
      'src/data/blog-posts/best-shampoo-colour-treated-hair-australia.tsx',
      'src/pages/Booking.tsx',
      'src/components/Footer.tsx',
    ]);
    expect(selectSubmissionUrls(entries, { changedOnly: true, changedLocs })).toEqual([
      'https://hairpinns.com/blog/best-shampoo-colour-treated-hair-australia/',
      'https://hairpinns.com/booking/',
    ]);
    expect(selectSubmissionUrls(entries)).toHaveLength(3);
  });

  it('previews a changed-only run without calling IndexNow', async () => {
    const fetchImpl = () => {
      throw new Error('live IndexNow ping');
    };
    const logs = [];
    const original = console.log;
    console.log = (...args) => { logs.push(args.join(' ')); };
    try {
      const preview = await submitIndexNow(['--changed-only', '--since=1900-01-01', '--dry-run'], { fetchImpl });
      expect(preview.dryRun).toBe(true);
      expect(preview.submitted).toBe(0);
      expect(preview.urls.length).toBeGreaterThan(10);
      expect(logs.some((line) => line.includes('Dry run'))).toBe(true);
      expect(logs.some((line) => line.includes('No request sent'))).toBe(true);
    } finally {
      console.log = original;
    }
  });
});
