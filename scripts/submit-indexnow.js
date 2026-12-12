/**
 * Submit URLs to IndexNow (Bing, Yandex) for faster indexing.
 * Manual only. npm run build does not call this script, and it refuses a
 * live ping when CI or Netlify is set unless INDEXNOW_ALLOW_LIVE=1.
 *
 *   npm run submit-indexnow -- --dry-run
 *   npm run submit-indexnow -- --changed-only --dry-run
 *   npm run submit-indexnow -- --changed-only --since=2026-12-12
 *   npm run submit-indexnow -- --changed-only
 *
 * --changed-only sends sitemap URLs whose lastmod is on or after --since,
 * plus URLs mapped from the current git diff. It does not send the full sitemap.
 */
import { execFileSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { INDEXNOW_ENDPOINT, INDEXNOW_HOST, INDEXNOW_KEY, INDEXNOW_KEY_LOCATION } from '../shared/indexnow.js';
import { extractSitemapEntries, selectSubmissionUrls, urlsForChangedFiles } from './indexnow-urls.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const SITEMAP_PATH = resolve(root, 'public', 'sitemap.xml');

function gitNameOnly(args) {
  try {
    return execFileSync('git', ['diff', '--name-only', ...args], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).split('\n').map((line) => line.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

function changedContentFiles() {
  const branch = gitNameOnly(['origin/main...HEAD']);
  const lastCommit = gitNameOnly(['HEAD~1', 'HEAD']);
  const staged = gitNameOnly(['--cached']);
  const worktree = gitNameOnly([]);
  const committed = branch.length > 0 ? branch : lastCommit;
  return [...new Set([...committed, ...staged, ...worktree])];
}

export function parseIndexNowArgs(argv) {
  const args = { changedOnly: false, dryRun: false, since: undefined };
  for (const arg of argv) {
    if (arg === '--changed-only') args.changedOnly = true;
    else if (arg === '--dry-run') args.dryRun = true;
    else if (arg.startsWith('--since=')) args.since = arg.slice('--since='.length);
    else if (arg === '--help') args.help = true;
  }
  return args;
}

export async function submitIndexNow(argv = process.argv.slice(2), { fetchImpl = fetch } = {}) {
  const args = parseIndexNowArgs(argv);
  if (args.help) {
    console.log('Usage: node scripts/submit-indexnow.js [--changed-only] [--since=YYYY-MM-DD] [--dry-run]');
    return { submitted: 0, dryRun: true, urls: [] };
  }
  if (args.since && !/^\d{4}-\d{2}-\d{2}$/.test(args.since)) {
    console.error('[indexnow] --since must be YYYY-MM-DD.');
    process.exitCode = 1;
    return { submitted: 0, dryRun: true, urls: [] };
  }
  if (!existsSync(SITEMAP_PATH)) {
    console.error('[indexnow] sitemap.xml not found. Run npm run generate-sitemap first.');
    process.exitCode = 1;
    return { submitted: 0, dryRun: true, urls: [] };
  }

  const entries = extractSitemapEntries(readFileSync(SITEMAP_PATH, 'utf8'));
  if (entries.length === 0) {
    console.error('[indexnow] No URLs found in sitemap.');
    process.exitCode = 1;
    return { submitted: 0, dryRun: true, urls: [] };
  }

  const changedLocs = args.changedOnly ? urlsForChangedFiles(changedContentFiles()) : [];
  const urlList = selectSubmissionUrls(entries, {
    changedOnly: args.changedOnly,
    since: args.since,
    changedLocs,
  });

  if (urlList.length === 0) {
    console.log('[indexnow] No URLs selected. No request sent.');
    return { submitted: 0, dryRun: true, urls: [] };
  }

  if (args.dryRun) {
    console.log(`[indexnow] Dry run. ${urlList.length} URL(s). No request sent.`);
    urlList.forEach((loc) => console.log(loc));
    return { submitted: 0, dryRun: true, urls: urlList };
  }

  if ((process.env.CI || process.env.NETLIFY) && process.env.INDEXNOW_ALLOW_LIVE !== '1') {
    console.error('[indexnow] Refusing a live ping in CI or on Netlify. Run this script manually after an approved deploy, or pass --dry-run.');
    process.exitCode = 1;
    return { submitted: 0, dryRun: true, urls: urlList };
  }

  const body = {
    host: INDEXNOW_HOST,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_LOCATION,
    urlList,
  };

  try {
    const res = await fetchImpl(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      console.log(`[indexnow] Submitted ${urlList.length} URLs to Bing/Yandex (HTTP ${res.status})`);
      return { submitted: urlList.length, dryRun: false, urls: urlList };
    }

    const text = await res.text();
    console.error(`[indexnow] Failed HTTP ${res.status}:`, text);
    process.exitCode = 1;
    return { submitted: 0, dryRun: false, urls: urlList };
  } catch (err) {
    console.error('[indexnow] Error:', err.message);
    process.exitCode = 1;
    return { submitted: 0, dryRun: false, urls: urlList };
  }
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  submitIndexNow();
}
