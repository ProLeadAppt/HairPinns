/** Pure URL selection for IndexNow. This module never sends a request. */

export function extractSitemapEntries(xml) {
  const entries = [];
  for (const block of String(xml).split(/<url\b[^>]*>/i).slice(1)) {
    const loc = block.match(/<loc>([^<]+)<\/loc>/i)?.[1];
    if (!loc) continue;
    const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/i)?.[1];
    entries.push({ loc, lastmod });
  }
  return entries;
}

const PAGE_URLS = {
  'src/pages/Index.tsx': 'https://hairpinns.com/',
  'src/pages/About.tsx': 'https://hairpinns.com/about/',
  'src/pages/Services.tsx': 'https://hairpinns.com/services/',
  'src/pages/StraightUpSmoothing.tsx': 'https://hairpinns.com/straight-up-smoothing/',
  'src/pages/Booking.tsx': 'https://hairpinns.com/booking/',
  'src/pages/Contact.tsx': 'https://hairpinns.com/contact/',
  'src/pages/Collections.tsx': 'https://hairpinns.com/collections/',
  'src/pages/Blog.tsx': 'https://hairpinns.com/blog/',
  'src/pages/FAQ.tsx': 'https://hairpinns.com/faq/',
  'src/pages/Glossary.tsx': 'https://hairpinns.com/glossary/',
  'src/pages/AreasIndex.tsx': 'https://hairpinns.com/areas/',
  'src/pages/Updates.tsx': 'https://hairpinns.com/updates/',
  'src/pages/Privacy.tsx': 'https://hairpinns.com/privacy/',
  'src/pages/Terms.tsx': 'https://hairpinns.com/terms/',
  'src/pages/Shipping.tsx': 'https://hairpinns.com/policies/shipping/',
  'src/pages/Returns.tsx': 'https://hairpinns.com/policies/returns/',
};

/** Map changed source files to canonical site URLs. Unknown files are skipped. */
export function urlsForChangedFiles(files) {
  const urls = [];
  for (const file of files) {
    const normalised = String(file).replaceAll('\\', '/');
    const blog = normalised.match(/^src\/data\/blog-posts\/([a-z0-9-]+)\.tsx$/);
    if (blog) urls.push(`https://hairpinns.com/blog/${blog[1]}/`);
    if (PAGE_URLS[normalised]) urls.push(PAGE_URLS[normalised]);
  }
  return [...new Set(urls)];
}

/**
 * All sitemap URLs, or only changed ones.
 * Changed mode keeps a URL when its lastmod is on or after `since`,
 * or when a git diff mapped that exact sitemap URL.
 */
export function selectSubmissionUrls(entries, { changedOnly = false, since, changedLocs = [] } = {}) {
  if (!changedOnly) return entries.map((entry) => entry.loc);

  const changed = new Set(changedLocs);
  const selected = entries
    .filter((entry) => {
      if (changed.has(entry.loc)) return true;
      return Boolean(since && entry.lastmod && entry.lastmod >= since);
    })
    .map((entry) => entry.loc);

  return [...new Set(selected)];
}
