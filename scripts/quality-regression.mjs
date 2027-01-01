import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEARCH_ROOTS = ['src', 'public', 'scripts'];
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.txt', '.html', '.toml', '.xml']);

const trackedEnvironmentFiles = execFileSync(
  'git',
  ['ls-files', '.env', '.env.local', '.env.*.local'],
  { cwd: ROOT, encoding: 'utf8' },
).trim();
assert.equal(
  trackedEnvironmentFiles,
  '',
  `Environment files must never be tracked by Git: ${trackedEnvironmentFiles}`,
);

async function textFiles(relativeDir) {
  const absoluteDir = path.join(ROOT, relativeDir);
  const entries = await readdir(absoluteDir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const relativePath = path.join(relativeDir, entry.name);
    if (entry.isDirectory()) files.push(...await textFiles(relativePath));
    else if (TEXT_EXTENSIONS.has(path.extname(entry.name))) files.push(relativePath);
  }
  return files;
}

const files = (await Promise.all(SEARCH_ROOTS.map(textFiles))).flat();
const corpus = [];
for (const relativePath of files) {
  corpus.push({ relativePath, text: await readFile(path.join(ROOT, relativePath), 'utf8') });
}

function occurrences(pattern, { exclude = [] } = {}) {
  const effectiveExclusions = ['scripts/quality-regression.mjs', 'scripts\\quality-regression.mjs', ...exclude];
  return corpus
    .filter(({ relativePath }) => {
      const normalizedPath = relativePath.replaceAll('\\', '/');
      return !effectiveExclusions.some((value) => normalizedPath.endsWith(value.replaceAll('\\', '/')));
    })
    .filter(({ text }) => pattern.test(text))
    .map(({ relativePath }) => relativePath);
}

const entityRegistrySource = await readFile(path.join(ROOT, 'src/config/entityRegistry.ts'), 'utf8');
const businessConfig = await readFile(path.join(ROOT, 'src/config/businessConfig.ts'), 'utf8');
assert.match(entityRegistrySource, /display:\s*["']0416 037 663["']/);
assert.match(entityRegistrySource, /raw:\s*["']\+61[0-9]{9}["']/);
assert.match(entityRegistrySource, /tel:\s*["']tel:\+61[0-9]{9}["']/);
assert.match(businessConfig, /import\s+\{\s*ENTITY_REGISTRY\s*\}\s+from\s+["']\.\/entityRegistry["']/);
assert.match(businessConfig, /export const BUSINESS_NAP = \{[\s\S]*\.\.\.ENTITY_REGISTRY\.contact/);

const homepageSource = await readFile(path.join(ROOT, 'src/pages/Index.tsx'), 'utf8');
const truthSchemaSource = await readFile(path.join(ROOT, 'src/lib/schema.ts'), 'utf8');
const reviewsPageSource = await readFile(path.join(ROOT, 'src/pages/Reviews.tsx'), 'utf8');
const reviewFeedbackSource = await readFile(path.join(ROOT, 'src/pages/ReviewFeedback.tsx'), 'utf8');
const reviewGoogleSource = await readFile(path.join(ROOT, 'src/pages/ReviewGoogle.tsx'), 'utf8');
const reviewChoicesSource = await readFile(path.join(ROOT, 'src/components/reviews/ReviewChoices.tsx'), 'utf8');
const homepageTrustSource = await readFile(path.join(ROOT, 'src/components/home/HeroSocialProofBar.tsx'), 'utf8');
const criticalHeaderSource = await readFile(path.join(ROOT, 'src/components/Header.tsx'), 'utf8');
const criticalViteConfigSource = await readFile(path.join(ROOT, 'vite.config.ts'), 'utf8');
const notificationAppSource = await readFile(path.join(ROOT, 'src/App.tsx'), 'utf8');
const notificationAdapterSource = await readFile(path.join(ROOT, 'src/hooks/use-toast.ts'), 'utf8');
const notificationMiniCartSource = await readFile(path.join(ROOT, 'src/components/cart/MiniCart.tsx'), 'utf8');
const cartProviderSource = await readFile(path.join(ROOT, 'src/contexts/CartContext.tsx'), 'utf8');
const errorBoundarySource = await readFile(path.join(ROOT, 'src/components/ErrorBoundary.tsx'), 'utf8');
const packageManifestSource = await readFile(path.join(ROOT, 'package.json'), 'utf8');
assert.doesNotMatch(
  packageManifestSource,
  /refresh-google-reviews|refresh-reviews|reviews:refresh/,
  'Package scripts must not restore the retired unverified Google review refresh pipeline',
);
const packageLockSource = await readFile(path.join(ROOT, 'package-lock.json'), 'utf8');
const bunLockSource = await readFile(path.join(ROOT, 'bun.lockb'), 'utf8');
const denoLockSource = await readFile(path.join(ROOT, 'deno.lock'), 'utf8');
const viewportImageGateSource = await readFile(path.join(ROOT, 'src/hooks/useViewportImageGate.ts'), 'utf8');
const bestSellersSource = await readFile(path.join(ROOT, 'src/components/home/BestSellers.tsx'), 'utf8');
const shopByConcernSource = await readFile(path.join(ROOT, 'src/components/home/ShopByConcern.tsx'), 'utf8');
const blogTrioSource = await readFile(path.join(ROOT, 'src/components/home/BlogTrio.tsx'), 'utf8');
const sulfateFreeGuideSource = await readFile(path.join(ROOT, 'src/data/blog-posts/sulfate-free-shampoo-australia.tsx'), 'utf8');
assert.doesNotMatch(sulfateFreeGuideSource, /QIQI Shampoo|most-sold|\$\d+(?:\.\d{2})?/, 'Sulfate-free guide must not retain disproven products, unsupported sales rankings or stale prices');
assert.match(sulfateFreeGuideSource, /aromaganic-pmint-hair-scalp-renewal-shampoo/, 'Sulfate-free guide must link to the current verified product');
assert.doesNotMatch(truthSchemaSource, /reviewCount:\s*["']762["']/);
assert.doesNotMatch(truthSchemaSource, /reviews\.slice\(/);
assert.match(truthSchemaSource, /aggregateRating:[\s\S]*fresha-venue-rating|fresha-venue-rating[\s\S]*aggregateRating:/, 'Homepage HairSalon schema must publish the verified Fresha aggregate rating');
assert.doesNotMatch(truthSchemaSource, /reviewCount:\s*762/);
assert.match(homepageSource, /generateFAQPageSchema\(homeFaqs\)/, 'Homepage FAQ schema must use the visible homepage FAQ source');
assert.doesNotMatch(homepageSource, /generateHowToSchema|googleReviews|PT2M|762\s+five-star/i);
assert.doesNotMatch(reviewsPageSource, /4\.9\s+stars|53\+\s+verified|googleReviews/i);
const reviewFlowSource = [reviewsPageSource, reviewFeedbackSource, reviewGoogleSource, reviewChoicesSource].join('\n');
assert.doesNotMatch(reviewFlowSource, /rating\s*(?:<=|>=|<|>)\s*[1-5]/, 'Review visibility must never branch on a rating threshold');
assert.doesNotMatch(reviewFlowSource, /glad you loved it|happy clients|sorry we didn['’]t meet your expectations/i, 'Sentiment-conditioned review steering must not return');
assert.doesNotMatch(reviewFlowSource, /canvas-confetti|confetti\(/, 'Review choices must not receive score-conditioned celebration');
assert.match(reviewChoicesSource, /data-review-choice=\{REVIEW_CHOICES\[0\]\.id\}[\s\S]*data-review-choice=\{REVIEW_CHOICES\[1\]\.id\}/, 'The shared review handoff must expose both public and private choices');
assert.equal((reviewChoicesSource.match(/group flex min-h-48 flex-col justify-between bg-\[hsl\(var\(--after-hours-cream\)\)\]/g) ?? []).length, 2, 'Public and private review choices must retain equal visual prominence');
assert.match(reviewsPageSource, /<ReviewChoices rating=\{selectedRating\}/, 'Selected ratings must flow into the same neutral choice component');
assert.match(reviewsPageSource, /editorial-route editorial-route--dark/, 'The main review route must opt into the dark editorial contrast variant');
assert.match(reviewGoogleSource, /editorial-route editorial-route--dark/, 'The legacy Google review route must opt into the dark editorial contrast variant');
assert.doesNotMatch(reviewFeedbackSource, /localStorage/, 'Private feedback PII must not persist across browser sessions');
assert.match(reviewFeedbackSource, /sessionStorage\.setItem\(SESSION_DRAFT_KEY, formData\.feedback\)/, 'Only the feedback message may receive same-tab draft recovery');
assert.doesNotMatch(homepageTrustSource, /762|4\.9\s*\/\s*5|no drama/i);
assert.match(homepageTrustSource, /14-day unopened returns/);
assert.match(homepageTrustSource, /Packed in Bangor, NSW/);
assert.doesNotMatch(criticalViteConfigSource, /id\.includes\(['"]react['"]\)/, 'React vendor matching must not capture every package containing “react”');
assert.match(criticalViteConfigSource, /react\|react-dom\|react-router\|react-router-dom/, 'React vendor matching must remain limited to core packages');
assert.match(criticalHeaderSource, /matchMedia\(["']\(min-width: 1280px\)["']\)/, 'Desktop header enhancements must follow the xl breakpoint');
assert.match(criticalHeaderSource, /showDesktopEnhancements[\s\S]*?<ShopDropdown \/>/, 'Mobile must not mount the desktop shop dropdown');
assert.match(criticalHeaderSource, /to="\/search"[\s\S]*aria-label="Search"/, 'Header must expose a Search action without crowding the five-item navigation');
assert.doesNotMatch(notificationAppSource, /components\/ui\/toaster|<Toaster\s*\/>/, 'The duplicate Radix toast renderer must not return');
assert.match(notificationAppSource, /<Sonner\s*\/>/, 'The shared Sonner notification surface must remain available');
assert.doesNotMatch(notificationAdapterSource, /import\s+\{[^}]*toast[^}]*\}\s+from\s+["']sonner["']/, 'The notification adapter must not statically load Sonner');
assert.match(notificationAdapterSource, /import\(["']sonner["']\)/, 'Legacy form notifications must dynamically route through Sonner');
assert.match(notificationAdapterSource, /hp:notification-intent/, 'Programmatic notifications must activate the deferred renderer');
assert.match(notificationAppSource, /useSyncExternalStore\([\s\S]*subscribeNotificationRendererRequest[\s\S]*wasNotificationRendererRequested/, 'Notification requests must use a race-safe external-store subscription');
assert.deepEqual(
  occurrences(/from\s+["']sonner["']/, { exclude: ['src/components/ui/sonner.tsx'] }),
  [],
  'All notification producers must use the activation-aware deferred adapter',
);
assert.doesNotMatch(notificationMiniCartSource, /from\s+["']sonner["']/, 'The global mini cart must use the deferred notification adapter');
assert.doesNotMatch(packageManifestSource, /@radix-ui\/react-toast/, 'The unused Radix toast dependency must not return');
assert.doesNotMatch(denoLockSource, /@radix-ui\/react-toast/, 'Deno lock state must not restore the unused Radix toast dependency');
assert.doesNotMatch(notificationAppSource, /QueryClient(?:Provider)?/, 'The app shell must not restore an unused global React Query provider');
assert.doesNotMatch(notificationAppSource, /TooltipProvider/, 'The app shell must not restore an unused global Tooltip provider without a real consumer');
assert.doesNotMatch(notificationAppSource, /import\s+\{\s*Toaster\s+as\s+Sonner\s*\}\s+from\s+["']@\/components\/ui\/sonner["']/, 'The notification renderer must not return to the startup graph');
assert.match(notificationAppSource, /lazy\(\(\)\s*=>\s*import\(["']@\/components\/ui\/sonner["']\)/, 'The notification renderer must stay interaction-deferred');
assert.match(notificationAppSource, /['"]pointerdown['"][\s\S]*['"]keydown['"][\s\S]*['"]focusin['"]/, 'The deferred notification renderer must activate for pointer, keyboard, and focus intent');
assert.match(notificationAppSource, /markNotificationRendererReady\(\)/, 'Queued notifications must wait for the renderer to commit');
assert.doesNotMatch(cartProviderSource, /import\s+MiniCartDrawer\s+from/, 'The mini-cart drawer must not return to the startup graph');
assert.doesNotMatch(cartProviderSource, /import\s+\{[^}]*getCart[^}]*\}\s+from\s+["']@\/lib\/shopify["']/, 'Persisted cart hydration must not eagerly load the Shopify client');
assert.match(cartProviderSource, /lazy\(loadMiniCartDrawer\)/, 'The mini-cart drawer must remain interaction-deferred');
assert.match(cartProviderSource, /from\s+["']@\/lib\/cartApi["']/, 'Persisted cart hydration must use the server-owned cart API');
assert.match(cartProviderSource, /getCartSnapshot\(cartId\)/, 'Persisted cart hydration must accept the authoritative server snapshot');
assert.doesNotMatch(cartProviderSource, /@\/lib\/shopify/, 'Cart state must not read Shopify directly in the browser');
assert.match(cartProviderSource, /drawerRequested\s*\?[\s\S]*<Suspense fallback=\{null\}>[\s\S]*<MiniCartDrawer/, 'The deferred drawer must mount only after cart intent');
assert.doesNotMatch(errorBoundarySource, /import\s+Footer\s+from/, 'The recovery footer must not return to the startup graph');
assert.match(errorBoundarySource, /lazy\(\(\)\s*=>\s*import\(["']@\/components\/Footer["']\)\)/, 'The recovery footer must remain failure-deferred');
assert.match(errorBoundarySource, /<SilentErrorBoundary>\s*<Suspense fallback=\{null\}>\s*<Footer\s*\/>\s*<\/Suspense>\s*<\/SilentErrorBoundary>/, 'The recovery footer must retain its guarded local Suspense boundary');
assert.doesNotMatch(packageManifestSource, /@tanstack\/react-query/, 'The unused React Query dependency must not return without a real consumer');
assert.doesNotMatch(packageLockSource, /@tanstack\/(?:react-query|query-core)/, 'npm lock state must not restore the unused React Query dependency');
assert.doesNotMatch(bunLockSource, /@tanstack\/(?:react-query|query-core)/, 'Bun lock state must not restore the unused React Query dependency');
assert.doesNotMatch(denoLockSource, /@tanstack\/(?:react-query|query-core)/, 'Deno lock state must not restore the unused React Query dependency');
assert.doesNotMatch(criticalViteConfigSource, /tanstack-query|@tanstack\/react-query/, 'Vite must not restore a dead React Query chunk rule');
assert.match(viewportImageGateSource, /HairPinnsPrerender/, 'Lower-homepage images must stay inert while prerender HTML is captured');
assert.match(viewportImageGateSource, /IntersectionObserver/, 'Lower-homepage image URLs must wait for viewport intent');
for (const [name, source] of [
  ['product shelf', bestSellersSource],
  ['shop-by-concern', shopByConcernSource],
  ['guide desk', blogTrioSource],
]) {
  assert.match(source, /useViewportImageGate/, `${name} must use the shared viewport image gate`);
  assert.match(source, /imagesEnabled\s*\?/, `${name} must not serialize active image URLs during prerender`);
}
assert.doesNotMatch(bestSellersSource, /content-visibility-auto/, 'The observer-mounted product shelf must not double-defer rendering in WebKit');

assert.deepEqual(
  occurrences(/(?:\+61[-\s]*468[-\s]*093[-\s]*991|0468\s*093\s*991|61468093991)/),
  [],
  'Stale non-GBP phone number remains in source or public content',
);

assert.deepEqual(
  occurrences(/Composite of client feedback|real quote to be added before publish/i),
  [],
  'Published placeholder or composite-review copy remains',
);

assert.deepEqual(
  occurrences(/synthesiseCompareAt/, { exclude: ['src/lib/utils.ts'] }),
  [],
  'UI still synthesises an unverified comparison price',
);

assert.deepEqual(
  occurrences(/searchatlas|sa\.searchatlas\.com|dashboard\.searchatlas\.com/i, {
    exclude: ['.hermes/plans/2026-07-15_102209-hair-pinns-10x-audit-and-roadmap.md'],
  }),
  [],
  'SearchAtlas remains in deployable source',
);

assert.deepEqual(
  occurrences(/\/services#(?:colour|cuts|mid-length-straight-up-smoothing)(?=["'])/),
  [],
  'Broken service fragments remain in source or public content',
);

const searchResults = await readFile(path.join(ROOT, 'src/pages/SearchResults.tsx'), 'utf8');
assert.match(searchResults, /<SEOHead[\s\S]*?noIndex=\{true\}/, 'Internal search must be noindex');

const sitemapGenerator = await readFile(path.join(ROOT, 'scripts/generate-sitemap.js'), 'utf8');
assert.doesNotMatch(sitemapGenerator, /urls\.push\(url\(`\$\{BASE\}\/search/);
assert.doesNotMatch(
  sitemapGenerator,
  /urls\.push\(url\(`\$\{BASE\}\/reviews/,
  'The noindex review funnel must not be submitted in the sitemap',
);
assert.doesNotMatch(sitemapGenerator, /urls\.push\(url\(`\$\{BASE\}\/(?:llms|llm|humans|ai|\.well-known)/);
assert.match(sitemapGenerator, /canonicalSiteUrl/, 'Sitemap URLs must use the canonical trailing-slash helper');

const seoHead = await readFile(path.join(ROOT, 'src/components/SEOHead.tsx'), 'utf8');
assert.match(seoHead, /canonicalPageUrl/, 'SEOHead must normalize canonical and Open Graph URLs');
assert.match(seoHead, /canonicalizeSchemaUrls/, 'SEOHead must normalize same-site schema URLs');

const prerender = await readFile(path.join(ROOT, 'scripts/prerender.mjs'), 'utf8');
assert.match(prerender, /canonicalizeInternalHref/, 'Prerendered internal links must use trailing slashes');
const prerenderRoutes = await readFile(path.join(ROOT, 'scripts/collect-prerender-routes.js'), 'utf8');
assert.match(
  prerenderRoutes,
  /['"]\/collections\/jenas-daily-trio['"]/,
  'The paused Daily Trio route must prerender its truthful noindex document',
);
assert.match(prerender, /throw new Error\(`Prerender failed/, 'Any missing prerender route must fail the build');

const routeCollector = await readFile(path.join(ROOT, 'scripts/collect-prerender-routes.js'), 'utf8');
assert.doesNotMatch(routeCollector, /collectionHandles = \['juuce', 'qiqi', 'pure'/, 'Stale collection fallbacks must not be prerendered');
assert.match(routeCollector, /PUBLIC_COLLECTION_HANDLES[\s\S]*missingRequiredCollections/, 'Current customer-facing Shopify collection handles must be guarded from the shared taxonomy');
assert.match(routeCollector, /REQUIRED_CATALOGUE_PRODUCTS[\s\S]*missingRequiredProducts/, 'Required catalogue product handles must be guarded before publishing routes');
assert.match(routeCollector, /CHRISTMAS_PRODUCTS[\s\S]*missingChristmasProducts[\s\S]*Seasonal Christmas packs are missing/, 'Missing seasonal Christmas packs must warn without failing the build');
assert.doesNotMatch(routeCollector, /available_for_sale:true/, 'Sold-out Shopify products must remain routable');

const sitemapXml = await readFile(path.join(ROOT, 'public/sitemap.xml'), 'utf8');
for (const handle of [
  'aromaganic-curly-curl-hair-curly-hair-conditioner',
  'aromaganic-curly-curl-hair-curly-hair-shampoo',
  'juuce-sea-air-mist-beachy',
]) {
  assert.match(sitemapXml, new RegExp(`/products/${handle}/`), `Sold-out product missing from sitemap: ${handle}`);
}

const appSource = await readFile(path.join(ROOT, 'src/App.tsx'), 'utf8');
const exactRouterPaths = [...appSource.matchAll(/<Route\s+path="(\/[^"]*)"/g)]
  .map((match) => match[1])
  .filter((route) => !route.includes(':') && route !== '/*');
const staticPageBlock = routeCollector.match(/const staticPages = \[([\s\S]*?)\];/)?.[1] || '';
const prerenderedExactPaths = new Set([...staticPageBlock.matchAll(/['"](\/[^'"]*)['"]/g)].map((match) => match[1]));
const intentionallyPrivatePaths = new Set([
  '/collections/jenas-daily-trio',
  '/dev/collections',
  '/dev/shopify',
  '/500',
]);

const schemaSource = await readFile(path.join(ROOT, 'src/lib/schema.ts'), 'utf8');
assert.match(schemaSource, /shippingDestination:[\s\S]*?addressCountry:\s*'AU'/, 'Product schema must restrict shipping to Australia');
assert.match(schemaSource, /eligibleRegion:[\s\S]*?name:\s*'Australia'/, 'Product offers must be Australia-only');
assert.match(schemaSource, /applicableCountry:\s*'AU'/, 'Merchant return policy must be scoped to Australia');

const indexHtml = await readFile(path.join(ROOT, 'index.html'), 'utf8');
assert.doesNotMatch(indexHtml, /searchatlas|sa\.searchatlas\.com|dashboard\.searchatlas\.com/i, 'SearchAtlas loader remains in index.html');
assert.doesNotMatch(indexHtml, /fonts\.googleapis\.com|fonts\.gstatic\.com/, 'Critical fonts must be self-hosted');
assert.doesNotMatch(indexHtml, /googletagmanager\.com\/gtag\/js/, 'GA4 must not compete with first paint');
assert.match(indexHtml, /gtag\(['"]config['"],\s*['"]G-N6Y1TJMWGG['"]\)/, 'GA4 config must be queued before deferred events');
assert.doesNotMatch(indexHtml, /rel="preload"[^>]+hero-poster\.avif/, 'Do not preload the desktop video poster as the mobile LCP image');
assert.doesNotMatch(indexHtml, /rel="preload"[^>]+as="image"/, 'Global image preloads must not compete with route-specific LCP images');

const trackingScripts = await readFile(path.join(ROOT, 'src/components/tracking/TrackingScripts.tsx'), 'utf8');
assert.match(trackingScripts, /googletagmanager\.com\/gtag\/js/, 'Deferred tracking must still load GA4');
assert.doesNotMatch(trackingScripts, /gtag\?\.\(['"]config['"]/, 'Deferred loader must not queue a duplicate GA4 config/page view');

const indexCss = await readFile(path.join(ROOT, 'src/index.css'), 'utf8');
assert.match(indexCss, /--hp-lavender:\s*280 47\.3684% 96\.2745%/, 'Jena’s light lavender surface must remain a shared token');
assert.match(indexCss, /--hp-purple:\s*280 40\.7767% 40\.3922%/, 'Jena’s brighter purple must remain a shared token');
assert.match(indexCss, /--after-hours-copper:\s*var\(--hp-purple\)/, 'Legacy copper accents must use Jena’s purple palette');

const ogImageSource = await readFile(path.join(ROOT, 'scripts/generate-og-images.mjs'), 'utf8');
assert.doesNotMatch(
  ogImageSource,
  /#(?:E8A87C|C4A575|D4A574|A97B8F)\b/i,
  'Open Graph artwork must not restore the retired orange, tan or dusty-mauve palette',
);
assert.match(ogImageSource, /#753D91/, 'Open Graph artwork must use Jena’s brighter purple');
assert.match(ogImageSource, /#F7F1FA/, 'Open Graph artwork must use Jena’s light lavender');

const heroSource = await readFile(path.join(ROOT, 'src/components/home/HeroHome.tsx'), 'utf8');
assert.match(heroSource, /Shop hair care/, 'Hero CTA must expose its visible shopping label');
assert.match(heroSource, /Book Bangor salon/, 'Hero must keep a clear salon booking CTA');
assert.match(heroSource, /Salon Hair Care & QIQI Smoothing in Bangor, Shipped Australia-Wide\./, 'Hero must use the approved SEO H1');
assert.match(heroSource, /HeroTrustBar/, 'Hero must show the Fresha and Google trust bar above the headline');
assert.doesNotMatch(heroSource, /actually/, 'Hero H1 must not use a generic italic word swap');
assert.doesNotMatch(heroSource, /01 \//, 'Hero must not use numbered section counters');
assert.match(heroSource, /hero-journal-640w\.avif[\s\S]*?srcSet=/, 'Hero must use the approved responsive first-party finish image');
assert.match(heroSource, /hero-journal-mobile-640w\.avif/, 'Mobile hero must avoid decoding pixels that CSS immediately crops away');
assert.match(heroSource, /loading="eager"[\s\S]*?fetchpriority="high"/, 'Homepage hero must prioritise its own LCP image');
assert.doesNotMatch(heroSource, /hero-reel|<video/, 'Hero art direction must not be replaced after LCP by unrelated video footage');
assert.doesNotMatch(heroSource, /["']Fraunces["']/, 'Hero must not pull the optional Fraunces family into the critical path');

const socialProofSource = await readFile(path.join(ROOT, 'src/components/home/HeroSocialProofBar.tsx'), 'utf8');
assert.doesNotMatch(socialProofSource, /text-foreground\/60/, 'Trust-strip supporting text must meet WCAG AA contrast');

const jenaPromiseSource = await readFile(path.join(ROOT, 'src/components/home/JenaPromise.tsx'), 'utf8');
assert.match(jenaPromiseSource, /jena-founder-540w\.avif[\s\S]*?srcSet=/, 'Founder proof must offer a mobile-sized clean AVIF portrait');
assert.match(jenaPromiseSource, /jena-founder-1080w\.webp/, 'Founder proof must retain a WebP fallback');
assert.doesNotMatch(jenaPromiseSource, /jena-headshot|MEET JENA/, 'Founder proof must not restore the portrait with baked campaign text');
assert.match(jenaPromiseSource, /Behind the chair since 2009/, 'Founder proof must retain Jena’s working-hairdresser context');
assert.match(jenaPromiseSource, /Shop the shelf[\s\S]*Read Jena/, 'Founder proof must keep commerce primary and biography secondary');
assert.doesNotMatch(jenaPromiseSource, /Award|Heart|Sparkles|999px/, 'Founder proof must not regress to generic icon-list styling');

const beforeAfterSource = await readFile(path.join(ROOT, 'src/components/home/BeforeAfterShowcase.tsx'), 'utf8');
assert.match(beforeAfterSource, /hairdresser-taking-care-her-client-1280w\.avif/, 'Salon comparison must use the optimized finish image');
assert.match(beforeAfterSource, /brunette-woman-getting-her-hair-washed-1280w\.avif/, 'Salon comparison must use the optimized basin image');

const productShelfSource = await readFile(path.join(ROOT, 'src/components/home/BestSellers.tsx'), 'utf8');
assert.doesNotMatch(productShelfSource, /aria-label=\{`Add \$\{product\.title\} to bag`\}/, 'Quick-add accessible name must include the visible button label');
assert.match(productShelfSource, /min-h-11/, 'Mobile quick-add target must be at least 44px tall');
assert.doesNotMatch(productShelfSource, /most reordered|keep reordering/i, 'Curated product picks must not claim unsupported reorder data');
assert.doesNotMatch(productShelfSource, /0[1-9] \//, 'Product shelf must not use numbered section counters');
assert.match(productShelfSource, /object-contain/, 'Product packaging must not be cropped inside the editorial plates');
assert.match(productShelfSource, /\(max-width: 1023px\) 50vw, 30vw/, 'Secondary product images must request candidates sized for the two-column mobile shelf');
assert.match(productShelfSource, /Shop all products/, 'Product shelf must close with a route to the full catalogue');
assert.match(productShelfSource, /From Jena/, 'Product shelf must keep the chair-side heading');
assert.doesNotMatch(productShelfSource, /text-\[0\.66rem\][^\n]*after-hours-copper/, 'Small shelf labels need stronger than decorative copper contrast on paper');
assert.doesNotMatch(productShelfSource, /rounded-card|hover:shadow-lg/, 'Product shelf must not regress to generic floating card chrome');

const guideDeskSource = await readFile(path.join(ROOT, 'src/components/home/BlogTrio.tsx'), 'utf8');
assert.match(guideDeskSource, /homeFeaturedGuides\.slice\(0, 3\)/, 'Homepage advice desk must retain the first three curated guides');
assert.match(guideDeskSource, /post\.excerpt/, 'Homepage guides must render their descriptive excerpt');
assert.doesNotMatch(guideDeskSource, /post\.hook/, 'Homepage guides must not reference the nonexistent hook field');
assert.match(guideDeskSource, /04 \/ Read, learn, ask/, 'Advice desk must own its editorial sequence label');
assert.match(guideDeskSource, /`\/blog\/\$\{[^}]+\.slug\}`[\s\S]*to="\/blog"/, 'Advice desk must preserve article and guide-catalogue routes');
assert.match(guideDeskSource, /shopifyImageWebp[\s\S]*srcSet[\s\S]*sizes=/, 'Homepage guide images must retain responsive Shopify sources');
assert.doesNotMatch(guideDeskSource, /content-visibility-auto/, 'Deferred advice desk must not double-defer lazy images in WebKit');
assert.doesNotMatch(guideDeskSource, /rounded-card|hover:shadow-lg|<SectionHeader|<Badge/, 'Advice desk must not regress to generic floating card chrome');

const bookingBannerSource = await readFile(path.join(ROOT, 'src/components/home/BookingBanner.tsx'), 'utf8');
assert.match(bookingBannerSource, /Visit the Bangor salon/, 'Salon close must keep a clear visit heading');
assert.match(bookingBannerSource, /data-home-booking-close/, 'Salon close must expose a stable marker for sticky-bar suppression');
assert.match(bookingBannerSource, /href=\{BOOK_URL\}[\s\S]*Book on Fresha/, 'Salon close must retain the visible Fresha booking label and destination');
assert.match(bookingBannerSource, /trackBookingClick\("booking_banner", window\.location\.pathname\)/, 'Salon close must preserve booking attribution');
assert.match(bookingBannerSource, /target="_blank"[\s\S]*rel="noopener noreferrer"/, 'External Fresha booking must open safely in a new tab');
assert.match(bookingBannerSource, /BUSINESS_NAP[\s\S]*href=\{BUSINESS_NAP\.phone\.tel\}[\s\S]*\{BUSINESS_NAP\.phone\.display\}/, 'Salon close must render the canonical Hair Pinns mobile number from the NAP projection');
assert.match(bookingBannerSource, /jena-working-480w\.avif[\s\S]*srcSet[\s\S]*sizes=/, 'Salon close must use responsive first-party working imagery');
assert.doesNotMatch(bookingBannerSource, /aria-label="Book an appointment"|999px|bg-gradient|contentVisibility/, 'Salon close must not regress to mismatched labels, gradients, or double deferral');

const stickyBarSource = await readFile(path.join(ROOT, 'src/components/home/StickyBookBar.tsx'), 'utf8');
const floatingActionsSource = await readFile(path.join(ROOT, 'src/contexts/FloatingActionsContext.tsx'), 'utf8');
assert.match(floatingActionsSource, /\[data-home-booking-close\][\s\S]*\[data-home-footer\]/, 'Floating coordinator must detect the salon close and footer');
assert.match(floatingActionsSource, /new IntersectionObserver[\s\S]*new MutationObserver[\s\S]*childList: true, subtree: true/, 'Floating coordinator must observe viewport intersections and deferred mounts');
assert.match(floatingActionsSource, /new ResizeObserver[\s\S]*--mobile-action-dock-height/, 'Floating coordinator must publish the measured dock height');
assert.match(stickyBarSource, /requestAnimationFrame[\s\S]*cancelAnimationFrame/, 'Sticky commerce geometry checks must be frame-throttled and cleaned up');
assert.match(stickyBarSource, /window\.scrollY > 400/, 'Sticky commerce bar must retain its scroll threshold');
assert.match(stickyBarSource, /passedScrollThreshold && !dockBlocked/, 'Sticky commerce bar must retain shared blocker suppression');
assert.match(stickyBarSource, /data-mobile-action-dock=""/, 'Sticky commerce bar must expose the shared mobile-dock contract');
assert.match(stickyBarSource, /to="\/collections"[\s\S]*to="\/straight-up-smoothing"[\s\S]*to="\/blog"[\s\S]*href=\{BOOK_URL\}/, 'Sticky commerce bar must expose Shop, Straight Up, Advice, and Book');
assert.match(stickyBarSource, /safe-area-inset-bottom/, 'Sticky commerce bar must keep safe-area bottom padding');

const scrollTopSource = await readFile(path.join(ROOT, 'src/components/ScrollToTopButton.tsx'), 'utf8');
const motionSource = await readFile(path.join(ROOT, 'src/lib/motion.ts'), 'utf8');
const scrollRevealSource = await readFile(path.join(ROOT, 'src/hooks/useScrollReveal.ts'), 'utf8');
const tableOfContentsSource = await readFile(path.join(ROOT, 'src/components/blog/TableOfContents.tsx'), 'utf8');
const serviceDirectoryMotionSource = await readFile(path.join(ROOT, 'src/components/services/ServiceDirectory.tsx'), 'utf8');
assert.match(scrollTopSource, /window\.pageYOffset > 300/, 'Scroll-to-top control must retain its scroll threshold');
assert.match(scrollTopSource, /passedScrollThreshold && !scrollTopBlocked/, 'Scroll-to-top control must yield to shared blockers');
assert.match(scrollTopSource, /useFloatingActions/, 'Scroll-to-top control must consume the shared floating coordinator');
assert.match(motionSource, /prefers-reduced-motion: reduce[\s\S]*matches[\s\S]*\? "auto" : "smooth"/, 'Shared motion policy must map reduced motion to instant scrolling');
assert.match(scrollTopSource, /preferredScrollBehavior\(\)/, 'Scroll-to-top control must use the shared reduced-motion policy');
assert.match(scrollRevealSource, /prefersReducedMotion\(\)[\s\S]*classList\.add\("visible"\)/, 'Reduced-motion users must receive revealed content without an observer animation');
assert.match(tableOfContentsSource, /scrollIntoView\(\{ behavior: preferredScrollBehavior\(\) \}\)/, 'Blog table-of-contents scrolling must respect the shared motion policy');
assert.match(serviceDirectoryMotionSource, /window\.scrollTo\(\{ top, behavior: preferredScrollBehavior\(\) \}\)/, 'Service navigation scrolling must respect the shared motion policy');
assert.doesNotMatch(scrollTopSource, /transition-all/, 'Scroll-to-top control must not animate unrelated geometry');
assert.doesNotMatch(indexCss, /font-family:\s*"Fraunces"|fraunces-(?:italic-)?latin\.woff2/, 'Global typography must use one Playfair editorial face without loading legacy Fraunces');

const footerSource = await readFile(path.join(ROOT, 'src/components/Footer.tsx'), 'utf8');
assert.match(footerSource, /data-home-footer=""/, 'Footer must expose a stable marker for floating-control suppression');
assert.match(footerSource, /bg-\[hsl\(var\(--hp-lavender\)\)\][\s\S]*text-\[hsl\(var\(--hp-ink\)/, 'Footer must use a light lavender surface and readable ink');
assert.match(footerSource, /src=\{hairPinnsLogo\}/, 'Footer must retain the real Hair Pinns logo');
assert.doesNotMatch(footerSource, /brightness-0 invert/, 'The logo must remain recognisable in its original colours on the light footer');
assert.match(footerSource, /subscribeToNewsletter[\s\S]*source: "footer"/, 'Footer newsletter must retain Shopify subscriber capture');
assert.match(footerSource, /agree to receive Hair Pinns emails[\s\S]*unsubscribe any time/, 'Footer newsletter must retain explicit consent wording');
assert.doesNotMatch(footerSource, /leadconnectorhq|data-widget-id|hpCapture/, 'Footer must not load or send data to GoHighLevel');
assert.match(footerSource, /ENTITY_REGISTRY\.profiles\.instagram[\s\S]*ENTITY_REGISTRY\.profiles\.facebook/, 'Footer must retain registry-backed first-party social destinations');
assert.match(footerSource, /BUSINESS_NAP\.address\.street[\s\S]*BUSINESS_NAP\.phone\.tel[\s\S]*BUSINESS_NAP\.phone\.sms[\s\S]*BUSINESS_NAP\.phone\.whatsapp/, 'Footer must retain canonical address, phone, SMS, and WhatsApp contacts');
for (const route of ['/collections', '/blog', '/policies/shipping', '/policies/returns', '/faq', '/glossary', '/services', '/booking', '/about', '/areas', '/contact', '/privacy', '/terms']) {
  assert.match(footerSource, new RegExp(route.replaceAll('/', '\\/')), `Footer must retain route ${route}`);
}
assert.match(footerSource, /BUSINESS_WEEK_DISPLAY as salonHours[\s\S]*salonHours\.map\(\(\[day, hours\]\)/, 'Footer must render the seven-day schedule projected from the entity registry');
assert.match(footerSource, /min-h-11[\s\S]*aria-label="Footer navigation"[\s\S]*aria-label="Legal links"/, 'Footer navigation and legal links must retain 44px touch targets and named regions');
assert.match(footerSource, /munyal\.com\.au[\s\S]*Visa[\s\S]*Mastercard[\s\S]*Afterpay[\s\S]*Zip/, 'Footer must retain Munyal credit and accepted payment labels');
assert.match(footerSource, /aria-label="Accepted payment methods"[\s\S]*hp-ink\)\/0\.68|hp-ink\)\/0\.68[^\n]*aria-label="Accepted payment methods"/, 'Small footer payment labels need readable ink on the light surface');
assert.doesNotMatch(footerSource, /bg-muted|rounded-xl|rounded-full|<Instagram|<Facebook|<MapPin|<Phone/, 'After-Hours footer must not regress to pale template cards or generic icon circles');

const headerSource = await readFile(path.join(ROOT, 'src/components/Header.tsx'), 'utf8');
const mobileMenuSheetSource = await readFile(path.join(ROOT, 'src/components/navigation/MobileMenuSheet.tsx'), 'utf8');
assert.match(headerSource, /usePromotionNow[\s\S]*const headerPromotion = getHeaderPromotion\(promotionNow\)[\s\S]*to=\{headerPromotion\.href\}[\s\S]*\{headerPromotion\.message\}/, 'Header must retain live centralized promotion timing and fallback copy');
assert.match(headerSource, /data-cta-offer=\{headerPromotion\.id\}[\s\S]*trackPromoClick\("header_promo_strip"/, 'Header promo must retain click attribution and offer identity');
assert.match(headerSource, /hidden items-center gap-5 xl:flex[\s\S]*xl:hidden/, 'Full desktop navigation must wait until xl while tablet keeps the stable drawer');
assert.match(headerSource, /Straight Up Smoothing[\s\S]*Salon Services[\s\S]*Advice[\s\S]*About Jena/, 'Desktop navigation must keep the five approved routes, with Straight Up second');
assert.match(headerSource, /to: "\/straight-up-smoothing"/, 'Straight Up navigation must point at the dedicated hub');
assert.match(mobileMenuSheetSource, /aria-label="Mobile navigation"/, 'Mobile navigation must keep a named landmark');
for (const label of ['Shop', 'Straight Up Smoothing', 'Salon Services', 'Advice', 'About Jena']) {
  assert.match(mobileMenuSheetSource, new RegExp(label), `Mobile navigation must retain ${label}`);
}
assert.doesNotMatch(headerSource, /to="\/contact"/, 'Contact must leave the header and stay on About Jena and the footer');
assert.match(headerSource, /aria-label=\{itemCount > 0 \? `View cart[\s\S]*xl:hidden[\s\S]*aria-haspopup="dialog"/, 'Mobile header must expose direct cart access before the menu');
assert.doesNotMatch(headerSource, /from ["']@\/components\/ui\/sheet["']/, 'Header must not statically import the mobile dialog runtime');
assert.match(headerSource, /const MobileMenuSheet = lazy\(\(\) => import\("@\/components\/navigation\/MobileMenuSheet"\)\)[\s\S]*mobileMenuRequested \? \([\s\S]*<MobileMenuSheet/, 'Mobile dialog runtime must load only after menu intent');
assert.match(headerSource, /onCloseAutoFocus=\{\(\) => \{[\s\S]*mobileCartHandoffRef\.current[\s\S]*openCart\(returnTarget\)[\s\S]*mobileCartHandoffRef\.current = true;[\s\S]*setMobileMenuOpen\(false\)/, 'Mobile drawer must complete its close before handing focus to the cart');
assert.match(headerSource, /\[pathname\][\s\S]*event\.key === "Escape"[\s\S]*setMobileMenuOpen\(false\)/, 'Pending mobile menu intent must be cancellable by navigation and Escape');
assert.match(mobileMenuSheetSource, /trackBookingClick\("header_mobile"/, 'Mobile drawer must retain booking attribution');
assert.match(mobileMenuSheetSource, /onOpenAutoFocus[\s\S]*firstLinkRef\.current\?\.focus\(\)[\s\S]*onCloseAutoFocus[\s\S]*onCloseAutoFocus\(\)/, 'Mobile drawer must retain deterministic opening and delegated close focus');
assert.match(mobileMenuSheetSource, /flex w-full min-h-\[52px\][\s\S]*flex flex-col/, 'Mobile drawer must stack full width rows with 52px targets');
assert.doesNotMatch(mobileMenuSheetSource, /inline-flex min-h-12 items-center border-t/, 'Mobile drawer links must never render as inline wrapping chips');
assert.match(headerSource, /hp-lavender[\s\S]*#1f1629/, 'Header must use Jena’s light palette and deep plum ink');
assert.doesNotMatch(headerSource, /rounded-lg border border-border bg-muted\/30/, 'Mobile concerns must not regress to generic rounded tiles');

const shopDropdownSource = await readFile(path.join(ROOT, 'src/components/navigation/ShopDropdown.tsx'), 'utf8');
assert.match(shopDropdownSource, /SHOP_BY_HAIR_NEED\.map[\s\S]*SHOP_BY_PRODUCT\.map[\s\S]*FEATURED_BRANDS\.map[\s\S]*to="\/collections"/, 'Desktop shop ledger must retain the centralised hair need, product, and brand routes');
assert.match(shopDropdownSource, /w-\[48rem\][\s\S]*min-h-11[\s\S]*rounded-none/, 'Desktop shop ledger must retain editorial geometry and 44px targets');
assert.doesNotMatch(shopDropdownSource, /w-56|rounded-md|shadow-lg/, 'Desktop shop menu must not regress to the generic narrow dropdown');

const collectionsSource = await readFile(path.join(ROOT, 'src/pages/Collections.tsx'), 'utf8');
const collectionDetailSource = await readFile(path.join(ROOT, 'src/pages/CollectionDetail.tsx'), 'utf8');
const breadcrumbsSource = await readFile(path.join(ROOT, 'src/components/Breadcrumbs.tsx'), 'utf8');
assert.match(breadcrumbsSource, /<Fragment[\s\S]*<BreadcrumbItem>[\s\S]*<BreadcrumbSeparator/, 'Breadcrumbs must keep valid ordered-list semantics without div wrappers');
assert.doesNotMatch(breadcrumbsSource, /<div key=\{index\}/, 'Breadcrumb lists must not wrap list items in direct div children');
assert.match(indexCss, /--after-hours-paper:\s*var\(--hp-white\)/, 'Legacy paper surfaces must use the approved white refresh token');
assert.match(collectionsSource, /Shop by Hair Goal[\s\S]*Shop by Brand[\s\S]*Kids & Accessories/, 'Collection index must render the three approved shop bands');
assert.match(collectionsSource, /grid grid-cols-2[\s\S]*lg:grid-cols-4[\s\S]*DestinationCard/, 'Collection index must render a two-column mobile and four-column desktop catalogue');
assert.match(collectionsSource, /collectionImageSizes = "\(max-width: 767px\) 50vw/, 'Collection index must request mobile half-width Shopify image candidates');
assert.match(collectionsSource, /ProductTypeFilterBar/, 'Collection index must expose product type as a filter bar rather than a third tab');
assert.doesNotMatch(collectionsSource, /role="tablist"/, 'Collection index must not keep the cluttered three-tab selector');
assert.doesNotMatch(collectionsSource, /padStart\(2, "0"\)/, 'Collection index must not use 01 02 03 counters');
assert.doesNotMatch(collectionsSource, /Christmas packs are sold out|CHRISTMAS_PRODUCTS\.map|Seasonal edit \/ Christmas/, 'Collection index must not keep the leftover Christmas promo block');
assert.doesNotMatch(collectionsSource, /Jena.?s Daily Trio|10% saving|Search collections|Sort collections/, 'Paused Daily Trio and the redundant collection search/sort controls must stay off the shop hub');
assert.match(collectionsSource, /to="\/contact"[\s\S]*BUSINESS_NAP\.phone\.tel[\s\S]*BOOK_URL/, 'Collection advice close must preserve contact, phone, and booking routes');
assert.doesNotMatch(collectionsSource, /product-count|Most Products/, 'Collection index must not rank by incomplete GraphQL product counts');
assert.doesNotMatch(collectionsSource, /bg-gradient-to|radial-gradient|rounded-3xl|rounded-2xl/, 'Collection index must not regress to gradient or rounded template panels');
assert.doesNotMatch(collectionsSource, /text-\[(?:0\.62|0\.66)rem\][^\n]*after-hours-copper/, 'Small collection labels need stronger than decorative copper contrast');
assert.match(collectionDetailSource, /ProductTypeFilterBar/, 'Collection detail must expose the product type filter bar');
assert.match(collectionDetailSource, /grid grid-cols-2[\s\S]*sortedProducts\.map/, 'Collection detail must remain a two-column mobile product catalogue');
assert.match(collectionDetailSource, /object-contain[\s\S]*Quick View[\s\S]*Add to Bag/, 'Collection product plates must preserve full-image containment and both commerce actions');
assert.match(collectionDetailSource, /aria-label="Filter by price"[\s\S]*aria-label="Sort products"/, 'Collection controls must keep persistent accessible names');
assert.match(collectionDetailSource, /shouldShowControls[\s\S]*aria-label="Filter by price"/, 'Collection controls must only appear when the range is large enough to compare');
assert.match(collectionDetailSource, /min-h-11[\s\S]*Quick View[\s\S]*min-h-11[\s\S]*Add to Bag/, 'Collection product actions must remain at least 44px tall');
assert.match(collectionDetailSource, /faqs\.length > 0[\s\S]*faqs\.map[\s\S]*<details/, 'Collection FAQ schema must have a matching visible disclosure section');
assert.match(collectionDetailSource, /Collection Temporarily Unavailable[\s\S]*canonical=\{`https:\/\/hairpinns\.com\/collections\/\$\{handle\}`\}[\s\S]*noIndex/, 'Collection fallback must publish a canonical no-index SEO state so prerender terminates after Shopify failures');
assert.doesNotMatch(collectionDetailSource, /TrustStrip|762\+ five-star|Newest First|sortBy === "newest"/, 'Collection detail must not expose unsourced review proof or a no-op newest sort');

const productDetailSource = await readFile(path.join(ROOT, 'src/pages/ProductDetail.tsx'), 'utf8');
const stickyProductSource = await readFile(path.join(ROOT, 'src/components/conversion/StickyAddToCart.tsx'), 'utf8');
const scrollToTopSource = await readFile(path.join(ROOT, 'src/components/ScrollToTopButton.tsx'), 'utf8');
const productRecommendationsSource = await readFile(path.join(ROOT, 'src/components/product/ProductRecommendations.tsx'), 'utf8');
const socialShareSource = await readFile(path.join(ROOT, 'src/components/blog/SocialShareBar.tsx'), 'utf8');
const relatedContentSource = await readFile(path.join(ROOT, 'src/components/RelatedContent.tsx'), 'utf8');
const aboutSource = await readFile(path.join(ROOT, 'src/pages/About.tsx'), 'utf8');
const imageGallerySource = await readFile(path.join(ROOT, 'src/components/gallery/ImageGallery.tsx'), 'utf8');
const servicesSource = await readFile(path.join(ROOT, 'src/pages/Services.tsx'), 'utf8');
const serviceDirectorySource = await readFile(path.join(ROOT, 'src/components/services/ServiceDirectory.tsx'), 'utf8');
const serviceDetailSource = await readFile(path.join(ROOT, 'src/pages/ServiceDetail.tsx'), 'utf8');
const serviceDetailExperienceSource = await readFile(path.join(ROOT, 'src/components/services/ServiceDetailExperience.tsx'), 'utf8');
const serviceDetailDataSource = await readFile(path.join(ROOT, 'src/data/serviceDetails.ts'), 'utf8');
const bookingSource = await readFile(path.join(ROOT, 'src/pages/Booking.tsx'), 'utf8');
const contactSource = await readFile(path.join(ROOT, 'src/pages/Contact.tsx'), 'utf8');
const contactFormSource = await readFile(path.join(ROOT, 'src/components/forms/ContactForm.tsx'), 'utf8');
const miniCartSource = await readFile(path.join(ROOT, 'src/components/cart/MiniCart.tsx'), 'utf8');
const productSearchSource = await readFile(path.join(ROOT, 'src/components/product/ProductSearch.tsx'), 'utf8');
const searchResultsSource = await readFile(path.join(ROOT, 'src/pages/SearchResults.tsx'), 'utf8');
assert.match(productDetailSource, /data-product-purchase-actions=""/, 'Product detail needs a stable primary-purchase marker');
assert.match(productDetailSource, /data-product-detail-core=""/, 'Product detail needs a stable core marker for floating-control handoff');
assert.match(productDetailSource, /object-contain/, 'Product detail gallery must preserve complete product imagery');
assert.match(productDetailSource, /Free Australian shipping over/, 'Product detail must lead with the free Australian shipping line');
assert.match(productDetailSource, /Shipping details/, 'Product detail must keep shipping rates behind an expandable toggle');
assert.match(productDetailSource, /Standard<\/dt><dd>\$9\.95 · See destination estimates/, 'Product detail must use the published standard rate and regional policy estimates');
assert.match(productDetailSource, /JenaExplainsVideo/, 'Product detail must reserve a hidden-when-empty Jena video slot');
assert.match(productDetailSource, /Pairs well with|ProductRecommendations/, 'Product detail must keep a pairs-well-with recommendation strip');
assert.match(productDetailSource, /prerenderReady=\{recommendationsReady\}/, 'Product detail prerender must wait for pairs-well-with links');
assert.match(productDetailSource, /Express<\/dt><dd>\$14\.95 · Timing varies by destination/, 'Product detail must use the published express rate without a nationwide timing promise');
assert.match(productDetailSource, /FREE_SHIPPING_THRESHOLD_DISPLAY/, 'Product detail must use the canonical free-shipping threshold');
assert.match(productDetailSource, /visibleOptionNames[\s\S]*?Default Title/, 'Product detail must hide Shopify default-only option chrome');
assert.doesNotMatch(productDetailSource, /TrustStrip|ShippingCalculator|EstimatedDelivery|UrgencyIndicator|FrequentlyBoughtTogether/, 'Product detail must not expose unsourced proof, simulated delivery, or arbitrary bundles');
assert.match(stickyProductSource, /querySelector\('\[data-product-purchase-actions\]'\)/, 'Sticky product action must yield over the real purchase controls');
assert.match(stickyProductSource, /data-home-footer|querySelector\('footer'\)/, 'Sticky product action must yield over the footer');
assert.match(stickyProductSource, /requestAnimationFrame|cancelAnimationFrame/, 'Sticky product visibility must be frame-throttled and cleaned up');
assert.match(stickyProductSource, /data-product-sticky-purchase=""/, 'Sticky product action needs a stable test marker');
assert.match(floatingActionsSource, /\[data-product-detail-core\]/, 'Scroll-to-top control must yield throughout the core product detail');
assert.doesNotMatch(productRecommendationsSource, /content-visibility-auto/, 'Async product recommendations must remain scrollable in WebKit');
assert.match(productRecommendationsSource, /RecommendationContext = "collection" \| "catalogue" \| "curated"/, 'Recommendation copy must reflect its actual data relationship');
assert.match(productRecommendationsSource, /Pairs well with/, 'Recommendation shelf must use the Pairs well with heading');
assert.match(productRecommendationsSource, /grid-cols-2[\s\S]*object-contain[\s\S]*View product/, 'Recommendation shelf must stay compact, identifiable, and honest on mobile');
assert.match(productRecommendationsSource, /!text-\[hsl\(var\(--hp-ink\)\)\][\s\S]*data-recommendation-catalogue=""[\s\S]*Browse catalogue/, 'Recommendation shelf must resist global link colour overrides and balance the mobile final row');
assert.match(productRecommendationsSource, /text-xs text-\[hsl\(var\(--hp-ink\)\/0\.72\)\] line-through/, 'Recommendation compare-at prices must retain AA contrast');
assert.doesNotMatch(productRecommendationsSource, /Complete the Set|Add to Bag|hover:shadow|rounded-card/, 'Recommendations must not imply a set, fake add-to-cart, or regress to template cards');
assert.match(socialShareSource, /variant\?: "fixed" \| "inline"[\s\S]*variant = "fixed"/, 'Shared social controls must preserve the BlogPost fixed default and expose the PDP inline variant');
assert.match(productDetailSource, /variant="editorial"[\s\S]*data-product-share-close=""[\s\S]*variant="inline"/, 'PDP must route conditional related content into the inline share close');
assert.ok(productDetailSource.indexOf('<ProductRecommendations') < productDetailSource.indexOf('data-product-share-close=""'), 'Recommendation shelf must precede the terminal share close');
assert.match(stickyProductSource, /\[data-product-share-close\]/, 'Sticky purchase action must yield over the product share close');
assert.match(floatingActionsSource, /\[data-product-share-close\]/, 'Scroll-to-top control must yield over the product share close');
assert.match(floatingActionsSource, /\[data-product-recommendations\]/, 'Scroll-to-top control must not cover recommendation products');
assert.match(relatedContentSource, /variant\?: "default" \| "editorial"[\s\S]*variant = "default"/, 'Related content must preserve existing routes while allowing the PDP editorial variant');
assert.match(aboutSource, /data-about-page=""[\s\S]*data-about-hero=""[\s\S]*data-about-work=""[\s\S]*data-about-close=""/, 'About route needs stable founder, proof, and close markers');
assert.match(aboutSource, /jena-founder-540w\.avif[\s\S]*jena-founder-1080w\.webp[\s\S]*jena-working-480w\.avif[\s\S]*jena-working-1170w\.webp/, 'About route must use approved responsive founder and working imagery');
assert.match(aboutSource, /trackBookingClick\("about_hero"[\s\S]*to="\/collections"[\s\S]*trackBookingClick\("about_close"[\s\S]*BUSINESS_NAP\.phone\.tel/, 'About route must preserve tracked Fresha, commerce, and canonical phone paths');
assert.match(aboutSource, /generateFAQPageSchema\(aboutFaqs\)[\s\S]*schemaJson=\{\[jenaPersonSchema, breadcrumbSchema, faqSchema, salonSchema\]\}/, 'About FAQ content and schema must share one source, with a complete HairSalon node');
assert.match(aboutSource, /image: `\$\{SITE_URL\}\$\{jenaFounderWebp1080\}`/, 'About Person schema must use the clean founder portrait');
assert.match(aboutSource, /ImageGallery columns=\{3\} images=\{galleryImages\} variant="editorial"/, 'About work proof must use the editorial gallery variant');
assert.doesNotMatch(aboutSource, /Sarah M\.|Emma L\.|Michelle T\.|Foiling Master|Vidal Sassoon Advanced Cutting ABC|Same-day appointments|No filters, no stock photos|jena-headshot\.webp/, 'About route must not restore unsupported testimonials, credentials, availability, media, or campaign-headshot claims');
assert.match(imageGallerySource, /variant\?: "default" \| "editorial"[\s\S]*variant = "default"/, 'Shared gallery must preserve its existing default while exposing the About editorial variant');
assert.match(imageGallerySource, /role="dialog"[\s\S]*aria-modal="true"/, 'Shared gallery lightbox must expose modal dialog semantics');
assert.match(imageGallerySource, /event\.key === "Escape"/, 'Shared gallery lightbox must close on Escape');
assert.match(imageGallerySource, /triggerRefs\.current\[returnIndex\]\?\.focus/, 'Shared gallery lightbox must restore trigger focus');
assert.match(imageGallerySource, /fallbackSrc\?: string[\s\S]*type="image\/avif"[\s\S]*img\.fallbackSrc \|\| img\.src/, 'Shared gallery must support AVIF sources with WebP image fallbacks');
assert.match(aboutSource, /fallbackSrc: salonInteriorWebp[\s\S]*fallbackSrc: bobResultWebp/, 'About work proof must provide WebP fallbacks for every AVIF gallery image');
assert.match(floatingActionsSource, /\[data-about-page\]/, 'Scroll-to-top control must not cover the About founder journey');
const servicesDataBlock = servicesSource.slice(servicesSource.indexOf('const serviceCategories'), servicesSource.indexOf('// Scroll spy'));
assert.equal((servicesDataBlock.match(/\n\s+id: "/g) || []).length, 13, 'Services directory must keep the Fresha sections, including Infrared Sauna, plus services that remain from the previous list.');
assert.equal((servicesDataBlock.match(/\n\s+price: /g) || []).length, 83, 'Services directory must keep the Fresha menu, including Infrared Sauna and services that remain from the previous list.');
assert.match(servicesSource, /Infrared Sauna/, 'Services directory must publish the Fresha Infrared Sauna listing');
const serviceMapBlock = servicesSource.slice(servicesSource.indexOf('const serviceSlugMap'), servicesSource.indexOf('export const serviceCategories'));
assert.equal((serviceMapBlock.match(/: "/g) || []).length, 15, 'Services directory must preserve all 15 detail-page mappings');
assert.match(servicesSource, /generateOrganizationSchema[\s\S]*generateEnhancedLocalBusinessSchema[\s\S]*generateFAQPageSchema[\s\S]*generateBreadcrumbSchema[\s\S]*generateServiceItemListSchema/, 'Services route must preserve its five schema sources');
assert.doesNotMatch(servicesSource, /GoogleReviewBadge|TrustStrip|ReviewStrip|StickyBooking/, 'Services directory must not restore stacked proof strips or overlapping booking controls');
assert.match(serviceDirectorySource, /data-services-page=""[\s\S]*data-services-hero=""[\s\S]*data-services-nav=""[\s\S]*data-services-directory=""[\s\S]*data-services-close=""/, 'Services directory needs stable journey markers');
assert.match(serviceDirectorySource, /categories\.map\([\s\S]*category\.services\.map\([\s\S]*aria-label=\{`Book now, \$\{service\.title\} on Fresha`\}/, 'Bookable services must retain a tracked Fresha action with visible text in its accessible name');
assert.match(serviceDirectorySource, /service\.bookUrl \|\| BOOK_URL/, 'Standalone colour and foil services must book through their Fresha offer links');
assert.doesNotMatch(servicesSource, /bookOnline: false|aren't bookable online/, 'Standalone colour services must no longer be marked as offline bookings');
assert.doesNotMatch(serviceDirectorySource, /after-hours-plum\)\/0\.(?:46|58|6)\)|opacity-60/, 'Small service-directory labels must retain AA contrast');
assert.match(serviceDirectorySource, /serviceSlugMap\[service\.title\][\s\S]*to=\{`\/services\/\$\{category\.id\}\/\$\{serviceSlug\}`\}/, 'Mapped services must preserve their detail routes');
assert.match(serviceDirectorySource, /<details[\s\S]*Service details[\s\S]*service\.description/, 'Optional service copy must remain available through native disclosure');
assert.match(serviceDirectorySource, /BUSINESS_NAP\.phone\.tel[\s\S]*BUSINESS_NAP\.address\.full[\s\S]*to="\/areas"/, 'Services close must use canonical phone, address, and area routes');
assert.doesNotMatch(serviceDirectorySource, /`tel:\$\{BUSINESS_NAP\.phone\.tel\}`/, 'Services close must not duplicate the tel protocol');
assert.match(serviceDirectorySource, /min-h-11[\s\S]*Book now[\s\S]*min-h-11[\s\S]*Service guide/, 'Service actions must retain 44px targets');
assert.match(servicesSource, /offerItemId=s:3101079[\s\S]*offerItemId=s:3599794/, 'Foil and colour Fresha offer links must stay on the services menu');
assert.match(floatingActionsSource, /\[data-about-page\], \[data-services-page\], \[data-service-detail\]/, 'Scroll-to-top control must not cover editorial About, Services, or service-detail journeys');
assert.equal((serviceDetailDataSource.match(/metaDescription:\s*"/g) || []).length, 15, 'Service-detail data must preserve all 15 dedicated service routes');
assert.equal((serviceDetailDataSource.match(/\n\s+services: \[/g) || []).length, 5, 'Service-detail data must preserve all five routed categories');
assert.match(serviceDetailSource, /generateEnhancedServiceSchema[\s\S]*generateBreadcrumbSchema[\s\S]*generateFAQPageSchema[\s\S]*generateHowToSchema[\s\S]*generateWebPageSchema/, 'Service-detail controller must preserve all five schema sources');
assert.match(serviceDetailSource, /<Navigate to="\/services" replace \/>[\s\S]*ServiceDetailExperience/, 'Unknown service routes must preserve their redirect and valid routes must use the shared renderer');
assert.doesNotMatch(serviceDetailSource, /GoogleReviewBadge|TrustStrip|ReviewStrip|StickyBooking|same-day appointments|Starting from/, 'Service-detail controller must not restore stacked proof, floating booking, unsupported availability, or inexact price labels');
assert.match(serviceDetailExperienceSource, /data-service-detail=""[\s\S]*data-service-detail-hero=""[\s\S]*data-service-detail-overview=""[\s\S]*data-service-detail-process=""[\s\S]*data-service-detail-close=""/, 'Service-detail renderer needs stable hero, appointment, process, and close markers');
assert.match(serviceDetailExperienceSource, /trackBookingClick\(`service_detail_hero_[\s\S]*trackBookingClick\(`service_detail_close_/, 'Service-detail renderer must preserve tracked Fresha actions at the hero and close');
assert.match(serviceDetailExperienceSource, /data-service-detail-homecare[\s\S]*homeCareBundles\.products\.map[\s\S]*data-service-detail-faq[\s\S]*<details/, 'Service-detail renderer must preserve home-care links and native FAQ disclosure');
assert.match(serviceDetailExperienceSource, /data-service-detail-related[\s\S]*relatedServices\.map[\s\S]*<RelatedContent/, 'Service-detail renderer must preserve related services and editorial guidance');
assert.match(serviceDetailExperienceSource, /BUSINESS_NAP\.phone\.tel[\s\S]*BUSINESS_NAP\.address\.full[\s\S]*Back to the service menu/, 'Service-detail close must preserve canonical phone, address, and directory return');
assert.doesNotMatch(serviceDetailExperienceSource, /same-day appointments|Starting from|rounded-card|hover:scale|shadow-lg/, 'Service-detail renderer must not restore unsupported availability, inexact pricing, or generic conversion-card styling');
assert.match(breadcrumbsSource, /variant\?: "default" \| "dark"[\s\S]*isDark[\s\S]*hp-ink/, 'Shared breadcrumbs must remain readable on the refreshed light headers');

// After-Hours booking handoff invariants.
for (const marker of ['data-booking-page', 'data-booking-hero', 'data-booking-steps', 'data-booking-notes', 'data-booking-faq', 'data-booking-close']) {
  assert.match(bookingSource, new RegExp(marker), `Booking page must preserve ${marker}`);
}
assert.equal((bookingSource.match(/href=\{BOOK_URL\}/g) || []).length, 2, 'Booking page must keep one Fresha action at the hero and one at the close');
assert.match(bookingSource, /trackBookingClick\("booking_hero", "\/booking"\)/, 'Booking hero must preserve tracking');
assert.match(bookingSource, /trackBookingClick\("booking_close", "\/booking"\)/, 'Booking close must preserve tracking');
assert.match(bookingSource, /BUSINESS_NAP\.phone\.tel/, 'Booking help must use the canonical phone target');
assert.match(bookingSource, /generateFAQPageSchema\(bookingFaqs\)/, 'Booking FAQ schema must use the visible FAQ source');
assert.match(bookingSource, /generateBreadcrumbSchema/, 'Booking breadcrumb schema must remain present');
assert.equal((bookingSource.match(/question: "/g) || []).length, 5, 'Booking page must preserve five visible schema-matched FAQs');
assert.match(bookingSource, /<details key=\{faq\.question\}/, 'Booking FAQs must use native disclosures');
assert.match(bookingSource, /<Breadcrumbs[\s\S]*variant="dark"/, 'Booking hero must use the explicit dark breadcrumb variant');
assert.match(floatingActionsSource, /\[data-booking-page\]/, 'Booking journey must suppress the floating scroll-to-top control');
for (const unsupportedClaim of ['762+ five-star reviews', 'Same-day available', 'Klarna', 'Afterpay', '50% fee', 'free up to 24 hours', 'chat with Isabella', 'Takes about 2 minutes']) {
  assert.ok(!bookingSource.includes(unsupportedClaim), `Booking page must not restore unsupported claim: ${unsupportedClaim}`);
}

// After-Hours contact and visit invariants.
for (const marker of ['data-contact-page', 'data-contact-hero', 'data-contact-visit', 'data-contact-message', 'data-contact-faq', 'data-contact-close']) {
  assert.match(contactSource, new RegExp(marker), `Contact page must preserve ${marker}`);
}
assert.match(contactSource, /ENTITY_REGISTRY\.contact\.address\.fullForMaps/, 'Contact map must derive its address from the entity registry');
assert.match(contactSource, /BUSINESS_HOURS_DISPLAY\.map/, 'Contact must render hours projected from the entity registry');
assert.match(contactSource, /\.\.\.generateLocalBusinessSchema\(\)[\s\S]*email: BUSINESS_NAP\.email[\s\S]*hasMap: MAP_URL/, 'Contact schema must extend the shared canonical HairSalon entity');
assert.match(contactSource, /<iframe[\s\S]*loading="lazy"[\s\S]*title=\{`Hair Pinns at \$\{BUSINESS_NAP\.address\.full\}`\}/, 'Contact map must remain lazy and canonically named');
assert.match(contactSource, /<ContactForm formName="contact_page"[\s\S]*variant="editorial"/, 'Contact page must preserve the live contact form with the route-specific editorial shell');
assert.equal((contactSource.match(/question: "/g) || []).length, 4, 'Contact page must expose four schema-matched FAQs');
assert.match(contactSource, /generateFAQPageSchema\(contactFaqs\)/, 'Contact FAQ schema must use the visible FAQ source');
assert.match(contactSource, /trackBookingClick\("contact_close", "\/contact"\)/, 'Contact booking close must preserve attribution');
assert.match(floatingActionsSource, /\[data-contact-page\]/, 'Contact journey must suppress the floating scroll-to-top control');
assert.doesNotMatch(contactSource, /new Date\(|businessInfo|Open now|Currently closed|rear entrance|Wheelchair accessible|available 24\/7|within 24 hours/, 'Contact page must not restore browser-time status, duplicate business data, or unsupported access and response claims');
for (const formContract of ['submitNetlifyForm("hair-pinns-contact"', 'trackContactLead()', 'contactSchema.safeParse', 'Send Another Message']) {
  assert.ok(contactFormSource.includes(formContract), `Contact form must preserve operational contract: ${formContract}`);
}
assert.match(contactFormSource, /variant\?: "default" \| "editorial"[\s\S]*variant === "editorial"/, 'Contact form must preserve default styling and expose the editorial shell');
assert.doesNotMatch(contactFormSource, /within 24 hours|within 2 hours|Need immediate help|For urgent matters/, 'Contact form states must not promise unsupported response timing or urgency');

// After-Hours cart and checkout handoff invariants.
for (const marker of ['data-mini-cart', 'data-cart-loading', 'data-cart-error', 'data-cart-lines', 'data-cart-shipping', 'data-cart-empty', 'data-cart-checkout']) {
  assert.match(miniCartSource, new RegExp(marker), `Mini cart must preserve ${marker}`);
}
for (const cartContract of ['useCart()', 'removeLine(lineId)', 'prepareCheckout(discountCodes)', 'trackBeginCheckout', 'gotoCheckout(discountedCart.checkoutUrl)']) {
  assert.ok(miniCartSource.includes(cartContract), `Mini cart must preserve operational contract: ${cartContract}`);
}
assert.match(miniCartSource, /FREE_STANDARD_SHIPPING = 150[\s\S]*Standard shipping is \$9\.95[\s\S]*Free standard shipping applies from \$150/, 'Cart shipping handoff must preserve the published $9.95 and $150 facts');
assert.match(miniCartSource, /to="\/policies\/shipping"[\s\S]*to="\/policies\/returns"/, 'Cart must preserve shipping and returns policy routes');
assert.match(miniCartSource, /14-day returns on unopened products/, 'Cart returns language must preserve the published unopened-product condition');
assert.match(miniCartSource, /h-11 w-11[\s\S]*Remove \$\{merchandise/, 'Cart line removal must retain a 44px named target');
assert.match(miniCartSource, /disabled=\{isCheckingOut \|\| cartLoading \|\| !!cartError \|\| !hasItems\}/, 'Checkout must remain unavailable for empty, loading, or unrecoverable carts');
assert.match(miniCartSource, /merchandise\.title !== "Default Title"/, 'Cart must not display Shopify Default Title');
assert.doesNotMatch(miniCartSource, /searchProducts|upsellProducts|EstimatedDelivery|FreeShippingBar|You might also like|Estimated delivery|businessDays|hover:scale|rounded-card|shadow-lg/, 'Cart must not restore arbitrary upsells, simulated delivery, or generic conversion-card styling');

// After-Hours search and discovery invariants.
for (const marker of ['data-predictive-search', 'data-search-suggestions', 'data-search-loading', 'data-search-error', 'data-search-products', 'data-search-articles', 'data-search-empty']) {
  assert.match(productSearchSource, new RegExp(marker), `Predictive search must preserve ${marker}`);
}
for (const predictiveContract of ['searchProducts(trimmedQuery, maxResults)', 'searchBlogPosts(trimmedQuery', 'window.setTimeout', 'window.clearTimeout(timeout)', 'requestSequence.current', 'navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`)', 'role="searchbox"', 'event.preventDefault()', 'aria-controls', 'aria-live="polite"']) {
  assert.ok(productSearchSource.includes(predictiveContract), `Predictive search must preserve contract: ${predictiveContract}`);
}
assert.match(productSearchSource, /trimmedQuery\.length < 2/, 'Predictive search must wait for two meaningful characters');
assert.match(productSearchSource, /document\.addEventListener\("pointerdown"[\s\S]*document\.removeEventListener\("pointerdown"/, 'Predictive search must close outside and clean up its listener');
assert.doesNotMatch(productSearchSource, /Card|CardContent|rounded-lg|rounded-md|hover:-translate|hover:shadow|object-cover/, 'Predictive search must retain flat editorial styling and contained product imagery');

for (const marker of ['data-search-page', 'data-search-hero', 'data-search-desk', 'data-search-page-loading', 'data-search-start', 'data-search-page-error', 'data-search-page-empty', 'data-search-page-results', 'data-search-product-results', 'data-search-article-results']) {
  assert.match(searchResultsSource, new RegExp(marker), `Search results must preserve ${marker}`);
}
for (const searchContract of ['useSearchParams', 'searchProducts(query, 50)', 'searchBlogPosts(query, 12)', 'window.gtag("event", "search"', 'generateSearchResultsItemListSchema', 'generateBreadcrumbSchema', 'noIndex={true}', 'navigate(`/search?q=${encodeURIComponent(nextQuery)}`)']) {
  assert.ok(searchResultsSource.includes(searchContract), `Search results must preserve contract: ${searchContract}`);
}
assert.match(searchResultsSource, /useMemo\(\(\) => \{[\s\S]*sortBy === "price-low"[\s\S]*\}, \[rawProducts, sortBy\]\)/, 'Search sorting must be local and must not refetch Shopify');
assert.match(searchResultsSource, /productError && articles\.length === 0[\s\S]*data-search-partial-error/, 'Search must distinguish total and partial Shopify failures');
assert.doesNotMatch(searchResultsSource, /generateFAQPageSchema|FAQPage|Where can I buy|Does Hair Pinns ship|rounded-lg|hover:-translate|hover:shadow-lg|object-cover group-hover/, 'Search must not restore fabricated dynamic FAQ schema or generic hover-card styling');

const homeSource = await readFile(path.join(ROOT, 'src/pages/Index.tsx'), 'utf8');
assert.match(homeSource, /reserveClassName \|\| "min-h-px"/, 'Deferred sections need a physical sentinel so WebKit cannot skip lazy mounting');
assert.match(homeSource, /reserveClassName="min-h-\[/, 'Deferred homepage sections must reserve layout height before they mount');
assert.doesNotMatch(homeSource, /"@type":\s*"VideoObject"/, 'Homepage schema must not advertise a video that is no longer embedded');
assert.doesNotMatch(homeSource, /<DeferredSection className="reveal" fallback=\{null\}>\s*<Suspense fallback=\{null\}>\s*<JenaPromise/, 'Deferred founder proof must not depend on a reveal observer that ran before it mounted');
assert.doesNotMatch(homeSource, /<SectionNumber index="04"|<DeferredSection className="reveal py-12 bg-muted\/30"/, 'Advice desk must not retain a duplicate divider or reveal-dependent wrapper');
for (const component of ['ShopByConcern', 'BestSellers', 'JenaPromise', 'BookingBanner', 'HomeFaq', 'StraightUpShowcase', 'ReviewProofWall', 'AskJenaHub', 'BoxingDaySale']) {
  assert.match(homeSource, new RegExp(`<${component}\\s*\\/>`), `Product-first homepage is missing ${component}`);
}
assert.ok(
  homeSource.indexOf('<ShopByConcern />') < homeSource.indexOf('<BoxingDaySale />') &&
  homeSource.indexOf('<BoxingDaySale />') < homeSource.indexOf('<StraightUpShowcase />') &&
  homeSource.indexOf('<StraightUpShowcase />') < homeSource.indexOf('<BestSellers />') &&
  homeSource.indexOf('<BestSellers />') < homeSource.indexOf('<ReviewProofWall />') &&
  homeSource.indexOf('<ReviewProofWall />') < homeSource.indexOf('<AskJenaHub />') &&
  homeSource.indexOf('<AskJenaHub />') < homeSource.indexOf('<JenaPromise />') &&
  homeSource.indexOf('<JenaPromise />') < homeSource.indexOf('<BookingBanner />') &&
  homeSource.indexOf('<BookingBanner />') < homeSource.indexOf('<HomeFaq />'),
  'Homepage must route hair goals, Boxing Day, Straight Up, bestsellers, proof, advice, founder, salon, and FAQ in that order',
);
assert.doesNotMatch(homeSource, /<BeforeAfterShowcase\s*\/>|<ReviewsShowcase\s*\/>|<BlogTrio\s*\/>/, 'Retired homepage showcases must stay off the redesigned homepage');

const homeHeroSource = await readFile(path.join(ROOT, 'src/components/home/HeroHome.tsx'), 'utf8');
assert.ok(homeHeroSource.indexOf('to="/collections"') < homeHeroSource.indexOf('href={BOOK_URL}'), 'Homepage hero must present shopping before booking');
assert.match(homeHeroSource, /trackBookingClick\("hero_home_secondary"/, 'Homepage booking must use the central booking tracker and URL');
assert.match(homeHeroSource, /Shop hair care/, 'Homepage hero needs a clear product-first CTA');

const stickyActionSource = await readFile(path.join(ROOT, 'src/components/home/StickyBookBar.tsx'), 'utf8');
assert.match(stickyActionSource, /aria-label="Quick shop bar"/, 'Mobile sticky action must remain commerce-first');
assert.ok(stickyActionSource.indexOf('to="/collections"') < stickyActionSource.indexOf('href={BOOK_URL}'), 'Mobile sticky action must present shopping before salon booking');
assert.match(stickyActionSource, /if \(!visible\) return null;/, 'Hidden mobile sticky actions must be removed from keyboard navigation');

const commerceNavigationSource = await readFile(path.join(ROOT, 'src/config/commerceNavigation.data.js'), 'utf8');
for (const handle of ['frizz-free-must-haves', 'heat-protection', 'blonde-bombshells', 'pump-up-the-volume', 'curly-girlys']) {
  assert.match(commerceNavigationSource, new RegExp(handle), `Shop-by-concern destination missing: ${handle}`);
}

const globalCss = await readFile(path.join(ROOT, 'src/index.css'), 'utf8');
assert.match(globalCss, /@font-face[\s\S]*?font-family:\s*"Inter"/, 'Inter must be self-hosted');
assert.match(globalCss, /@font-face[\s\S]*?font-family:\s*"Playfair Display"/, 'Playfair Display must be self-hosted');
assert.match(globalCss, /\.section-number-label[\s\S]*?var\(--muted-foreground\)/, 'Editorial divider labels must use the WCAG-safe muted foreground');
assert.match(globalCss, /\.section-number-index[\s\S]*?var\(--brand-700\)/, 'Editorial divider numbers must use a WCAG-safe brand colour');

const trackingGateSource = await readFile(path.join(ROOT, 'src/components/tracking/TrackingGate.tsx'), 'utf8');
assert.doesNotMatch(trackingGateSource, /requestIdleCallback\(run/, 'Tracking must not load during an early idle slot before LCP');
assert.match(trackingGateSource, /addEventListener\(["']load["']/, 'Tracking must wait until the page load event');
assert.match(trackingGateSource, /addEventListener\(["']pointerdown["']/, 'User interaction must still activate tracking immediately');

const netlify = await readFile(path.join(ROOT, 'netlify.toml'), 'utf8');
assert.doesNotMatch(netlify, /searchatlas|sa\.searchatlas\.com|dashboard\.searchatlas\.com/i, 'SearchAtlas remains in CSP');
const robotsText = await readFile(path.join(ROOT, 'public/robots.txt'), 'utf8');
assert.equal(
  (robotsText.match(/^User-agent:/gm) || []).length,
  1,
  'Robots rules must remain in one universal group so crawl controls apply consistently',
);
assert.match(
  robotsText,
  /^User-agent: \*\s+[\s\S]*Disallow: \/checkout/m,
  'Transactional crawl rules must belong to the universal robots group',
);
const netlifyExactFromPaths = new Set(
  [...netlify.matchAll(/from\s*=\s*"(\/[^"]+)"/g)]
    .map((match) => match[1])
    .filter((route) => !route.includes('*') && !route.includes(':')),
);
for (const route of exactRouterPaths) {
  assert.ok(
    prerenderedExactPaths.has(route) || netlifyExactFromPaths.has(route) || intentionallyPrivatePaths.has(route),
    `Public router path is neither prerendered nor explicitly rewritten: ${route}`,
  );
}
assert.match(netlify, /from\s*=\s*"\/suburbs\/\*"[\s\S]*?status\s*=\s*301/, 'Legacy suburb routes need an edge redirect');
for (const operationalPath of ['/search', '/search/', '/confirm', '/order-confirmation', '/reviews/feedback', '/reviews/google']) {
  const escaped = operationalPath.replaceAll('/', '\\/');
  assert.match(
    netlify,
    new RegExp(`from\\s*=\\s*"${escaped}"[\\s\\S]*?to\\s*=\\s*"\\/index\\.html"[\\s\\S]*?status\\s*=\\s*200`),
    `Operational route needs an SPA rewrite: ${operationalPath}`,
  );
}
for (const [noindexPath, robotsPolicy] of [
  ['/search', 'noindex, follow'],
  ['/search/', 'noindex, follow'],
  ['/confirm', 'noindex, nofollow'],
  ['/order-confirmation', 'noindex, nofollow'],
  ['/reviews', 'noindex, follow'],
  ['/reviews/*', 'noindex, follow'],
]) {
  const escaped = noindexPath.replaceAll('/', '\\/').replace('*', '\\*');
  assert.match(
    netlify,
    new RegExp(`\\[\\[headers\\]\\]\\s+for\\s*=\\s*"${escaped}"\\s+\\[headers\\.values\\]\\s+X-Robots-Tag\\s*=\\s*"${robotsPolicy}"`),
    `Operational route needs an HTTP noindex policy: ${noindexPath}`,
  );
}
assert.match(
  netlify,
  /from\s*=\s*"\/\*"[\s\S]*?to\s*=\s*"\/404\.html"[\s\S]*?status\s*=\s*404/,
  'Unknown routes must return a real 404 response',
);

console.log(`Quality regression checks passed across ${files.length} files.`);
