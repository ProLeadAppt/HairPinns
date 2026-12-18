#!/usr/bin/env node
/**
 * Live IndexNow submitter for Hair Pinns. Zero npm dependencies.
 *
 * Verifies the public key file returns HTTP 200 with the exact key text,
 * reads the live sitemap (following <sitemapindex> when present), keeps
 * canonical host URLs, and POSTs them to https://api.indexnow.org/indexnow.
 *
 * A sitemap URL is included when --since-hours is 0, when it has no
 * <lastmod>, or when its <lastmod> falls inside the window. Defaults to a
 * dry run unless --submit is passed.
 *
 *   node scripts/indexnow-submit.mjs --since-hours=48
 *   node scripts/indexnow-submit.mjs --since-hours=0 --submit
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { INDEXNOW_HOST, INDEXNOW_KEY, INDEXNOW_KEY_LOCATION } from '../shared/indexnow.js';

const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_URLS_PER_REQUEST = 10000;
const FETCH_TIMEOUT_MS = 30000;

export function parseArgs(argv) {
  const args = new Map();
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const eq = token.indexOf('=');
    if (eq !== -1) {
      args.set(token.slice(2, eq), token.slice(eq + 1));
      continue;
    }
    const name = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args.set(name, next);
      i += 1;
    } else {
      args.set(name, 'true');
    }
  }
  return args;
}

export function decodeXml(value) {
  return String(value)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .trim();
}

function pageLocs(xml) {
  const locs = [];
  for (const match of xml.matchAll(/(?<!:)<loc>([^<]+)<\/loc>/g)) {
    locs.push(decodeXml(match[1]));
  }
  return locs;
}

/** Parse one sitemap document. Index documents return child sitemap URLs. */
export function parseSitemapDocument(xml) {
  const source = String(xml).replace(/^\uFEFF/, '');
  if (/<sitemapindex[\s>]/.test(source)) {
    return { kind: 'index', locs: pageLocs(source) };
  }
  const entries = [];
  for (const match of source.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)) {
    const block = match[1];
    const loc = block.match(/(?<!:)<loc>([^<]+)<\/loc>/)?.[1];
    if (!loc) continue;
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.trim();
    entries.push({ loc: decodeXml(loc), lastmod: lastmod || undefined });
  }
  return { kind: 'urlset', entries };
}

export function canonicalEntries(entries, host) {
  const seen = new Set();
  const kept = [];
  for (const entry of entries) {
    let parsed;
    try {
      parsed = new URL(entry.loc);
    } catch {
      continue;
    }
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
    if (parsed.host !== host) continue;
    if (seen.has(entry.loc)) continue;
    seen.add(entry.loc);
    kept.push(entry);
  }
  return kept;
}

/**
 * Keep every URL when cutoffMs is 0. Otherwise keep URLs with no lastmod,
 * an unparseable lastmod, or a lastmod at or after the cutoff.
 */
export function selectChangedUrls(entries, cutoffMs) {
  if (!cutoffMs) return entries.map((entry) => entry.loc);
  const selected = [];
  for (const entry of entries) {
    if (!entry.lastmod) {
      selected.push(entry.loc);
      continue;
    }
    const timestamp = Date.parse(entry.lastmod);
    if (Number.isNaN(timestamp) || timestamp >= cutoffMs) selected.push(entry.loc);
  }
  return selected;
}

async function fetchText(fetchImpl, url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  timer.unref?.();
  try {
    const response = await fetchImpl(url, { ...options, signal: controller.signal });
    const body = await response.text();
    return { response, body };
  } finally {
    clearTimeout(timer);
  }
}

export async function collectSitemapEntries(sitemapUrl, fetchImpl, seen = new Set()) {
  if (seen.has(sitemapUrl)) return [];
  seen.add(sitemapUrl);
  const { response, body } = await fetchText(fetchImpl, sitemapUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch sitemap ${sitemapUrl}: ${response.status}`);
  }
  const parsed = parseSitemapDocument(body);
  if (parsed.kind === 'index') {
    const nested = await Promise.all(parsed.locs.map((loc) => {
      const child = new URL(loc, sitemapUrl).href;
      return collectSitemapEntries(child, fetchImpl, seen);
    }));
    return nested.flat();
  }
  return parsed.entries;
}

function readUrlFile(filePath) {
  return readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((loc) => ({ loc }));
}

async function postBatches({ host, key, keyLocation, urlList, fetchImpl }) {
  for (let offset = 0; offset < urlList.length; offset += MAX_URLS_PER_REQUEST) {
    const batch = urlList.slice(offset, offset + MAX_URLS_PER_REQUEST);
    const payload = { host, key, keyLocation, urlList: batch };
    const { response, body } = await fetchText(fetchImpl, INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const accepted = response.status >= 200 && response.status < 300;
    console.log(`[indexnow] IndexNow POST status: ${response.status} ${response.statusText || ''} (${batch.length} URL(s))`.trim());
    if (!accepted) {
      console.error(body);
      return 1;
    }
  }
  return 0;
}

export async function runIndexNowSubmit(argv = [], { fetchImpl = globalThis.fetch, nowMs = Date.now() } = {}) {
  try {
    const args = parseArgs(argv);
    const host = args.get('host') || INDEXNOW_HOST;
    const key = args.get('key') || INDEXNOW_KEY;
    const keyLocation = args.get('key-location') || INDEXNOW_KEY_LOCATION;
    const sitemapUrl = args.get('sitemap') || `https://${host}/sitemap.xml`;
    const urlsFile = args.get('urls-file');
    const sinceRaw = args.get('since-hours') ?? '0';
    const doSubmit = args.get('submit') === 'true';

    if (!/^\d+$/.test(sinceRaw)) {
      console.error('[indexnow] --since-hours must be a non-negative integer (0 = all URLs).');
      return 1;
    }

    let keyUrl;
    try {
      keyUrl = new URL(keyLocation);
    } catch {
      console.error(`[indexnow] Invalid keyLocation: ${keyLocation}`);
      return 1;
    }
    if (keyUrl.protocol !== 'https:' || keyUrl.host !== host) {
      console.error(`[indexnow] keyLocation must be an https URL on ${host}.`);
      return 1;
    }

    const { response: keyResponse, body: keyBodyRaw } = await fetchText(fetchImpl, keyLocation, { redirect: 'manual' });
    const keyBody = keyBodyRaw.replace(/^\uFEFF/, '').trim();
    if (keyResponse.status !== 200 || keyBody !== key) {
      console.error(`[indexnow] Key check failed at ${keyLocation}: status=${keyResponse.status}, body length=${keyBody.length}`);
      return 1;
    }

    const sinceHours = Number(sinceRaw);
    const cutoffMs = sinceHours > 0 ? nowMs - sinceHours * 60 * 60 * 1000 : 0;
    const entries = urlsFile
      ? readUrlFile(urlsFile)
      : await collectSitemapEntries(sitemapUrl, fetchImpl);
    const canonical = canonicalEntries(entries, host);
    if (canonical.length === 0) {
      console.error(`[indexnow] No canonical ${host} URLs found.`);
      return 1;
    }
    const urlList = selectChangedUrls(canonical, cutoffMs);

    console.log(`[indexnow] Verified key at ${keyLocation}. Candidate URLs: ${urlList.length}`);
    if (!doSubmit) {
      console.log('[indexnow] DRY RUN (pass --submit to POST to IndexNow):');
      for (const url of urlList) console.log(`  ${url}`);
      return 0;
    }
    if (urlList.length === 0) {
      console.log('[indexnow] No URLs to submit.');
      return 0;
    }
    return await postBatches({ host, key, keyLocation, urlList, fetchImpl });
  } catch (error) {
    console.error(`[indexnow] ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  const exitCode = await runIndexNowSubmit(process.argv.slice(2));
  process.exit(exitCode);
}
