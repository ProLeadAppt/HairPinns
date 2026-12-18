import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { INDEXNOW_KEY, INDEXNOW_KEY_LOCATION } from '../shared/indexnow.js';
import {
  canonicalEntries,
  parseSitemapDocument,
  runIndexNowSubmit,
  selectChangedUrls,
} from './indexnow-submit.mjs';

const KEY_LOCATION = INDEXNOW_KEY_LOCATION;
const SITEMAP = 'https://hairpinns.com/sitemap.xml';
const NOW = Date.parse('2026-12-18T00:00:00Z');

const urlset = `<?xml version="1.0" encoding="UTF-8"?>
<urlset>
  <url>
    <loc>https://hairpinns.com/privacy/</loc>
    <changefreq>yearly</changefreq>
  </url>
  <url>
    <loc>https://hairpinns.com/blog/recent/</loc>
    <lastmod>2026-12-17</lastmod>
  </url>
  <url>
    <loc>https://hairpinns.com/blog/old/</loc>
    <lastmod>2026-12-01</lastmod>
  </url>
  <url>
    <loc>https://www.hairpinns.com/about/</loc>
    <lastmod>2026-12-17</lastmod>
  </url>
  <url>
    <loc>https://example.com/elsewhere/</loc>
    <lastmod>2026-12-17</lastmod>
  </url>
  <url>
    <loc>https://hairpinns.com/products/colour-care/?shade=a&amp;size=250</loc>
    <lastmod>2026-12-17</lastmod>
    <image:image>
      <image:loc>https://cdn.shopify.com/s/files/colour.jpg</image:loc>
    </image:image>
  </url>
</urlset>`;

function textResponse(body, status = 200, statusText = 'OK') {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    text: async () => body,
  };
}

function fakeFetch(pages) {
  const calls = [];
  const fetchImpl = async (url, options = {}) => {
    calls.push({ url, options });
    const page = pages[url];
    if (!page) throw new Error(`unexpected fetch ${url}`);
    return page;
  };
  return { calls, fetchImpl };
}

describe('IndexNow live submitter', () => {
  it('reads urlsets, sitemap indexes, and canonical hosts', () => {
    const parsed = parseSitemapDocument(urlset);
    expect(parsed.kind).toBe('urlset');
    expect(parsed.entries.map((entry) => entry.loc)).toContain(
      'https://hairpinns.com/products/colour-care/?shade=a&size=250',
    );
    expect(parsed.entries.map((entry) => entry.loc)).not.toContain('https://cdn.shopify.com/s/files/colour.jpg');

    const index = parseSitemapDocument(`
      <sitemapindex>
        <sitemap><loc>https://hairpinns.com/sitemap-pages.xml</loc></sitemap>
      </sitemapindex>
    `);
    expect(index).toEqual({ kind: 'index', locs: ['https://hairpinns.com/sitemap-pages.xml'] });

    const canonical = canonicalEntries(parsed.entries, 'hairpinns.com').map((entry) => entry.loc);
    expect(canonical).toEqual([
      'https://hairpinns.com/privacy/',
      'https://hairpinns.com/blog/recent/',
      'https://hairpinns.com/blog/old/',
      'https://hairpinns.com/products/colour-care/?shade=a&size=250',
    ]);
  });

  it('keeps URLs with no lastmod and drops URLs older than the window', () => {
    const entries = canonicalEntries(parseSitemapDocument(urlset).entries, 'hairpinns.com');
    const cutoff = NOW - 48 * 60 * 60 * 1000;
    expect(selectChangedUrls(entries, cutoff)).toEqual([
      'https://hairpinns.com/privacy/',
      'https://hairpinns.com/blog/recent/',
      'https://hairpinns.com/products/colour-care/?shade=a&size=250',
    ]);
    expect(selectChangedUrls(entries, 0)).toHaveLength(4);
  });

  it('dry-runs against the shared key and does not call IndexNow', async () => {
    const { calls, fetchImpl } = fakeFetch({
      [KEY_LOCATION]: textResponse(`${INDEXNOW_KEY}\n`),
      [SITEMAP]: textResponse(urlset),
    });
    const logs = [];
    const original = console.log;
    console.log = (...args) => { logs.push(args.join(' ')); };
    try {
      const code = await runIndexNowSubmit(['--since-hours=48'], { fetchImpl, nowMs: NOW });
      expect(code).toBe(0);
    } finally {
      console.log = original;
    }
    expect(calls.map((call) => call.url)).toEqual([KEY_LOCATION, SITEMAP]);
    expect(calls[0].options.redirect).toBe('manual');
    expect(logs.some((line) => line.includes('DRY RUN (pass --submit to POST to IndexNow)'))).toBe(true);
    expect(logs.some((line) => line.includes('https://hairpinns.com/privacy/'))).toBe(true);
    expect(logs.some((line) => line.includes('https://hairpinns.com/blog/old/'))).toBe(false);
    expect(logs.some((line) => line.includes('cdn.shopify.com'))).toBe(false);
  });

  it('follows a sitemap index and posts only when --submit is set', async () => {
    const child = 'https://hairpinns.com/sitemap-pages.xml';
    const { calls, fetchImpl } = fakeFetch({
      [KEY_LOCATION]: textResponse(INDEXNOW_KEY),
      [SITEMAP]: textResponse(`<sitemapindex><sitemap><loc>${child}</loc></sitemap></sitemapindex>`),
      [child]: textResponse('<urlset><url><loc>https://hairpinns.com/booking/</loc></url></urlset>'),
      'https://api.indexnow.org/indexnow': textResponse('', 200, 'OK'),
    });

    const dry = await runIndexNowSubmit(['--since-hours=0'], { fetchImpl, nowMs: NOW });
    expect(dry).toBe(0);
    expect(calls.some((call) => call.url === 'https://api.indexnow.org/indexnow')).toBe(false);

    calls.length = 0;
    const posted = await runIndexNowSubmit(['--since-hours=0', '--submit'], { fetchImpl, nowMs: NOW });
    expect(posted).toBe(0);
    const post = calls.find((call) => call.url === 'https://api.indexnow.org/indexnow');
    expect(post.options.method).toBe('POST');
    expect(JSON.parse(post.options.body)).toEqual({
      host: 'hairpinns.com',
      key: INDEXNOW_KEY,
      keyLocation: KEY_LOCATION,
      urlList: ['https://hairpinns.com/booking/'],
    });
  });

  it('stops when the live key file is missing or does not match', async () => {
    const mismatch = fakeFetch({
      [KEY_LOCATION]: textResponse('not-the-key'),
      [SITEMAP]: textResponse(urlset),
    });
    expect(await runIndexNowSubmit([], { fetchImpl: mismatch.fetchImpl, nowMs: NOW })).toBe(1);
    expect(mismatch.calls.map((call) => call.url)).toEqual([KEY_LOCATION]);

    const missing = fakeFetch({
      [KEY_LOCATION]: textResponse('missing', 404, 'Not Found'),
    });
    expect(await runIndexNowSubmit([], { fetchImpl: missing.fetchImpl, nowMs: NOW })).toBe(1);
  });

  it('hardcodes the public key in the deploy workflow and needs no secrets', () => {
    const keyFile = readFileSync('public/index-now-47c88da6-45b8-45df-af0e-5104971be587.txt', 'utf8').trim();
    const workflow = readFileSync('.github/workflows/indexnow.yml', 'utf8');
    expect(keyFile).toBe(INDEXNOW_KEY);
    expect(workflow).toContain(`INDEXNOW_HOST: hairpinns.com`);
    expect(workflow).toContain(`INDEXNOW_KEY: ${keyFile}`);
    expect(workflow).toContain(`INDEXNOW_KEY_LOCATION: https://hairpinns.com/${keyFile}.txt`);
    expect(workflow).toContain('INDEXNOW_SITEMAP: https://hairpinns.com/sitemap.xml');
    expect(workflow).toContain('sleep 90');
    expect(workflow).toContain('since_hours:');
    expect(workflow).toContain('submit:');
    expect(workflow).not.toContain('secrets.');
    expect(workflow).not.toContain('vars.');
  });
});
