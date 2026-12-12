import { auditImageUrl } from '../shared/auditImageUrl.js';

export const xmlEscape = (value) => {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

export const normaliseLastmod = (value) => {
  if (!value || typeof value !== 'string') return undefined;

  const isoDate = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoDate) {
    const [, year, month, day] = isoDate;
    const candidate = `${year}-${month}-${day}`;
    const parsed = new Date(`${candidate}T00:00:00Z`);
    return Number.isNaN(parsed.getTime()) ? undefined : candidate;
  }

  const months = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
  ];
  const humanDate = value.match(/^([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})$/);
  if (humanDate) {
    const monthIndex = months.indexOf(humanDate[1].toLowerCase());
    if (monthIndex < 0) return undefined;
    const candidate = `${humanDate[3]}-${String(monthIndex + 1).padStart(2, '0')}-${String(humanDate[2]).padStart(2, '0')}`;
    const parsed = new Date(`${candidate}T00:00:00Z`);
    return Number.isNaN(parsed.getTime()) ? undefined : candidate;
  }

  const dayFirst = value.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (dayFirst) {
    const monthIndex = months.indexOf(dayFirst[2].toLowerCase());
    if (monthIndex < 0) return undefined;
    const candidate = `${dayFirst[3]}-${String(monthIndex + 1).padStart(2, '0')}-${String(dayFirst[1]).padStart(2, '0')}`;
    const parsed = new Date(`${candidate}T00:00:00Z`);
    return Number.isNaN(parsed.getTime()) ? undefined : candidate;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString().slice(0, 10);
};

const readField = (block, name) =>
  block.match(new RegExp(`\\b${name}["']?\\s*:\\s*["']([^"']+)["']`))?.[1];

const freshnessFromBlock = (block) => normaliseLastmod(readField(block, 'updatedDate') || readField(block, 'date'));

export const parseBlogFreshness = (source) => {
  const entries = [];
  const slugs = [...source.matchAll(/\bslug["']?\s*:\s*["']([^"']+)["']/g)];

  slugs.forEach((match, index) => {
    const end = index + 1 < slugs.length ? slugs[index + 1].index : source.length;
    const block = source.slice(match.index, end);
    entries.push({ slug: match[1], lastmod: freshnessFromBlock(block) });
  });

  return entries;
};

/** Read one blog post module. lastmod is updatedDate when the file already has one. */
export const parseBlogPostFreshness = (source) => {
  const headerEnd = source.search(/\bcontent["']?\s*:/);
  const header = headerEnd >= 0 ? source.slice(0, headerEnd) : source;
  const slug = readField(header, 'slug');
  if (!slug) return undefined;
  return { slug, lastmod: freshnessFromBlock(header) };
};

export const parseLocationSlugs = (source) => {
  const slugs = [];
  const seen = new Set();
  const patterns = [
    /\bslug:\s*["']([a-z0-9-]+)["']/g,
    /["']([a-z0-9-]+)["']\s*:\s*\{/g,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(source)) !== null) {
      const slug = match[1];
      if (!/^[a-z0-9-]+-\d{4}$/.test(slug) || seen.has(slug)) continue;
      seen.add(slug);
      slugs.push(slug);
    }
  }

  return slugs;
};

export const renderSitemapUrl = (entry) => {
  const imageBlock = (entry.images || [])
    .slice(0, 5)
    .map(
      (image) => `    <image:image>\n      <image:loc>${xmlEscape(auditImageUrl(image.url))}</image:loc>${image.altText ? `\n      <image:title>${xmlEscape(image.altText)}</image:title>` : ''}\n    </image:image>`,
    )
    .join('\n');
  const lastmod = normaliseLastmod(entry.lastmod);

  return `  <url>\n    <loc>${xmlEscape(entry.loc)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority.toFixed(1)}</priority>${imageBlock ? `\n${imageBlock}` : ''}\n  </url>`;
};
