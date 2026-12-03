/**
 * SEO smoke test for the prerendered build output.
 *
 * Scans every HTML file under `dist/` and asserts the basics that crawlers
 * (especially Bingbot, which doesn't reliably execute JS) need to see:
 *   - exactly one <h1>
 *   - a <title>
 *   - <meta name="description">
 *   - <link rel="canonical">
 *   - at least one <script type="application/ld+json">
 *
 * Output: console table of findings. Exits non-zero when any prerendered
 * route is missing H1/title/description/canonical/JSON-LD — this fails the
 * build, preventing SEO regressions reaching production. To switch back to
 * report-only mode, change the final `process.exit(failures.length > 0 ? 1 : 0)`
 * back to `process.exit(0)`.
 *
 * Run after `vite build`:
 *   node scripts/seo-smoke-test.js
 */
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname, relative } from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';
import { readStorefrontToken } from './catalogue-snapshot.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const distDir = resolve(root, 'dist');

if (!existsSync(distDir)) {
  console.warn('[seo-smoke] dist/ not found. Run `vite build` first. Skipping.');
  process.exit(0);
}

// Find every index.html under dist/ (the prerendered route HTML).
// Uses git ls-files-style globbing via Node's built-in glob in Node 22+, but
// we fall back to a portable recursive walk for older runtimes.
import { readdirSync, statSync } from 'fs';

function walkHtmlFiles(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      // Skip asset bundles — we only care about route HTML.
      if (entry === 'assets' || entry === 'node_modules' || entry.startsWith('.')) continue;
      walkHtmlFiles(full, acc);
    } else if (entry === 'index.html' || entry === '404.html') {
      acc.push(full);
    }
  }
  return acc;
}

const htmlFiles = walkHtmlFiles(distDir);

if (htmlFiles.length === 0) {
  console.warn('[seo-smoke] No HTML files found in dist/. Did prerender run?');
  process.exit(0);
}

const findings = [];

for (const file of htmlFiles) {
  const route = '/' + relative(distDir, dirname(file)).replace(/\\/g, '/');
  const normalisedRoute = route === '/' || route === '/.' ? '/' : route;
  const html = readFileSync(file, 'utf8');

  // Skip the noindex 404 page from "missing canonical" complaints.
  const noIndex = /<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(html);

  const h1Count = (html.match(/<h1\b/gi) || []).length;
  const hasTitle = /<title>[^<]+<\/title>/i.test(html);
  const hasDescription = /<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(html);
  const hasCanonical = /<link\s+rel=["']canonical["']\s+href=["']https?:[^"']+["']/i.test(html);
  const jsonLdCount = (html.match(/<script[^>]*type=["']application\/ld\+json["'][^>]*>/gi) || []).length;
  const hasCapturedDynamicPreloads = /<link\b(?=[^>]*\brel=["']modulepreload["'])(?=[^>]*\bas=["']script["'])[^>]*>/i.test(html);

  const issues = [];
  if (h1Count === 0) issues.push('no <h1>');
  if (h1Count > 1) issues.push(`${h1Count} <h1>s`);
  if (!hasTitle) issues.push('no <title>');
  if (!hasDescription) issues.push('no meta description');
  if (!hasCanonical && !noIndex) issues.push('no canonical');
  if (jsonLdCount === 0 && !noIndex) issues.push('no JSON-LD');
  const catalogueMustBeIndexable = Boolean(readStorefrontToken());
  if (catalogueMustBeIndexable && /^\/products\/[^/]+\/?$/.test(normalisedRoute) && noIndex) issues.push('published product is noindex');
  if (
    catalogueMustBeIndexable
    && /^\/collections\/[^/]+\/?$/.test(normalisedRoute)
    && normalisedRoute.replace(/\/$/, '') !== '/collections/jenas-daily-trio'
    && noIndex
  ) issues.push('published collection is noindex');
  if (hasCapturedDynamicPreloads) issues.push('captured dynamic modulepreloads');

  findings.push({
    route: normalisedRoute,
    h1: h1Count,
    title: hasTitle,
    desc: hasDescription,
    canonical: hasCanonical,
    jsonLd: jsonLdCount,
    noIndex,
    issues: issues.join(', ') || 'OK',
  });
}

const failures = findings.filter((f) => f.issues !== 'OK');
const passed = findings.length - failures.length;

console.log(`\n[seo-smoke] Scanned ${findings.length} prerendered routes`);
console.log(`[seo-smoke] ${passed} OK, ${failures.length} with issues\n`);

if (failures.length > 0) {
  console.log('Routes needing attention:');
  console.log('─'.repeat(80));
  for (const f of failures) {
    console.log(`  ${f.route}`);
    console.log(`    → ${f.issues}`);
  }
  console.log('');
}

// Blocking by default: any failure (missing H1/title/description/canonical/
// JSON-LD on a prerendered route) fails the build, preventing SEO regressions
// from reaching production.
//
// Escape hatch: set SKIP_SEO_SMOKE=1 in the deploy environment to fall back to
// report-only mode for one build. Use only when a genuine emergency needs to
// ship and the failure has been verified as non-regressive. Don't make this
// the default — once a regression slips through, Bing/Google take weeks to
// re-evaluate.
const skip = process.env.SKIP_SEO_SMOKE === '1' || process.env.SKIP_SEO_SMOKE === 'true';
if (skip && failures.length > 0) {
  console.warn('[seo-smoke] SKIP_SEO_SMOKE is set — failures above are NOT blocking this build.');
  console.warn('[seo-smoke] Remove the env var on the next deploy and verify the regression is fixed.');
}
process.exit(!skip && failures.length > 0 ? 1 : 0);
