import { ReactNode, useEffect, useMemo } from "react";
import { SITE_URL, canonicalPageUrl, canonicalSiteUrl } from "@/config/businessConfig";
import { ENTITY_REGISTRY } from "@/config/entityRegistry";
import { buildSchemaGraph } from "@/lib/schema";
import { buildMetaDescription, buildMetaTitle } from "@/lib/metadata";

interface SEOHeadProps {
  /** Page title (used for <title> and og:title) */
  title: string;
  /** Page description (used for meta description and og:description) */
  description: string;
  /** Canonical URL (absolute URL for this page) */
  canonical: string;
  /** OG image URL (absolute URL, defaults to hairpinns.com/og-default.jpg) */
  ogImage?: string;
  /** Optional share image alt text for og:image:alt and twitter:image:alt */
  ogImageAlt?: string;
  /** OG type (defaults to 'website') */
  ogType?: string;
  /** Whether to add robots noindex meta tag */
  noIndex?: boolean;
  /** Whether a noindex page should also block link following */
  noFollow?: boolean;
  /** Alternate language link (hrefLang) */
  hrefLang?: string;
  /** JSON-LD schema markup */
  schemaJson?: Record<string, any> | Record<string, any>[];
  /**
   * Whether this render represents the final, prerender-capturable state of
   * the page. Defaults to true. Set to `false` from transient loading screens
   * so Puppeteer waits for the real data render before snapshotting.
   *
   * Without this gate, async-data pages (ProductDetail, CollectionDetail) can
   * be captured in their `<p>Loading…</p>` state because the SEOHead in the
   * loading branch races ahead and signals prerender-ready before the Shopify
   * fetch resolves.
   */
  prerenderReady?: boolean;
  /** Kept for back-compat; ignored, add custom tags via the imperative API */
  children?: ReactNode;
  /** ISO date for article:modified_time. Omit when the post has no updatedDate. */
  articleModifiedTime?: string;
}

const canonicalizeSchemaUrls = (value: unknown): unknown => {
  if (typeof value === 'string' && value.startsWith(SITE_URL)) {
    return canonicalSiteUrl(value);
  }
  if (Array.isArray(value)) return value.map(canonicalizeSchemaUrls);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, child]) => [key, canonicalizeSchemaUrls(child)]),
    );
  }
  return value;
};

/**
 * SEOHead Component
 *
 * Centralises all SEO-related head tags. We bypass react-helmet entirely and
 * inject tags directly into document.head via DOM APIs because:
 *
 *   1. react-helmet's async flush race-conditions with Puppeteer prerender,
 *      especially on pages with many tags (e.g. the homepage with 9 schemas).
 *   2. react-helmet silently drops <script> tags with string content during
 *      client render, so JSON-LD never lands in the DOM.
 *   3. Imperative DOM writes are synchronous; the marker fires instantly
 *      once every tag is present, eliminating timing bugs.
 *
 * Each tag we own is marked with data-seohead="true" so we can clear the
 * previous set before re-injecting on navigation.
 */
export const SEOHead = ({
  title,
  description,
  canonical,
  ogImage = "https://hairpinns.com/og-default.jpg",
  ogImageAlt,
  ogType = "website",
  noIndex = false,
  noFollow = false,
  hrefLang = "en-AU",
  schemaJson,
  prerenderReady = true,
  articleModifiedTime,
}: SEOHeadProps) => {
  // Normalise inputs to absolute URLs
  const cleanCanonical = canonicalPageUrl(canonical);
  const cleanOgImage = ogImage.startsWith("http")
    ? ogImage
    : `https://hairpinns.com${ogImage}`;
  const resolvedTitle = buildMetaTitle([title]);
  const resolvedDescription = buildMetaDescription(description);

  const schemaJSON = useMemo(() => {
    if (!schemaJson) return null;
    const rawSchemas = Array.isArray(schemaJson) ? schemaJson : [schemaJson];
    const schemas = rawSchemas.map((schema) => canonicalizeSchemaUrls(schema) as Record<string, unknown>);
    return JSON.stringify(buildSchemaGraph(schemas));
  }, [schemaJson]);

  useEffect(() => {
    const head = document.head;
    const OWN = 'data-seohead';

    // Clear any tags we previously owned
    head.querySelectorAll(`[${OWN}="true"]`).forEach((el) => el.remove());

    // <title>
    document.title = resolvedTitle;

    const addMeta = (attrs: Record<string, string>) => {
      const el = document.createElement('meta');
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      el.setAttribute(OWN, 'true');
      head.appendChild(el);
    };

    const addLink = (attrs: Record<string, string>) => {
      const el = document.createElement('link');
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
      el.setAttribute(OWN, 'true');
      head.appendChild(el);
    };

    const addScript = (json: string) => {
      const el = document.createElement('script');
      el.type = 'application/ld+json';
      el.setAttribute(OWN, 'true');
      el.setAttribute('data-seohead-schema', 'true');
      el.textContent = json;
      head.appendChild(el);
    };

    // Primary meta
    addMeta({ name: 'description', content: resolvedDescription });
    addMeta({ 'http-equiv': 'content-language', content: 'en-AU' });

    // Geo targeting, explicit AU signals for the wider search ecosystem.
    // Hair Pinns ships only within Australia and the salon is in Bangor NSW,
    // so we lean into these signals rather than presenting as a generic
    // English site. Coordinates come from the canonical entity registry and
    // retain their verification status and provenance there.
    addMeta({ name: 'geo.region', content: 'AU-NSW' });
    addMeta({ name: 'geo.placename', content: 'Bangor, New South Wales, Australia' });
    addMeta({ name: 'geo.position', content: `${ENTITY_REGISTRY.place.geo.latitude};${ENTITY_REGISTRY.place.geo.longitude}` });
    addMeta({ name: 'ICBM', content: `${ENTITY_REGISTRY.place.geo.latitude}, ${ENTITY_REGISTRY.place.geo.longitude}` });
    addMeta({ name: 'DC.coverage', content: 'Australia' });

    // Canonical + hreflang.
    //   - en-AU: primary and ONLY locale we serve. Hair Pinns ships only
    //     within Australia, so we deliberately do NOT advertise a generic
    //     `en` alternate (that would invite US/UK/CA traffic that can't
    //     convert and pollutes the analytics signal).
    //   - x-default: required when only one hreflang is declared; points
    //     at the same en-AU URL since that is the only version available.
    addLink({ rel: 'canonical', href: cleanCanonical });
    addLink({ rel: 'alternate', hreflang: hrefLang, href: cleanCanonical });
    if (hrefLang === 'en-AU') {
      addLink({ rel: 'alternate', hreflang: 'x-default', href: cleanCanonical });
    }

    // Robots
    if (noIndex) {
      addMeta({ name: 'robots', content: noFollow ? 'noindex, nofollow' : 'noindex, follow' });
    }

    // Open Graph
    addMeta({ property: 'og:type', content: ogType });
    addMeta({ property: 'og:title', content: resolvedTitle });
    addMeta({ property: 'og:description', content: resolvedDescription });
    addMeta({ property: 'og:url', content: cleanCanonical });
    addMeta({ property: 'og:image', content: cleanOgImage });
    addMeta({ property: 'og:image:width', content: '1200' });
    addMeta({ property: 'og:image:height', content: '630' });
    if (ogImageAlt) {
      addMeta({ property: 'og:image:alt', content: ogImageAlt });
    }
    addMeta({ property: 'og:locale', content: 'en_AU' });
    addMeta({ property: 'og:site_name', content: 'Hair Pinns' });
    if (articleModifiedTime) {
      addMeta({ property: 'article:modified_time', content: articleModifiedTime });
    }

    // Twitter
    addMeta({ name: 'twitter:card', content: 'summary_large_image' });
    addMeta({ name: 'twitter:title', content: resolvedTitle });
    addMeta({ name: 'twitter:description', content: resolvedDescription });
    addMeta({ name: 'twitter:image', content: cleanOgImage });
    if (ogImageAlt) {
      addMeta({ name: 'twitter:image:alt', content: ogImageAlt });
    }
    addMeta({ name: 'twitter:site', content: '@hairpinns' });
    addMeta({ name: 'twitter:creator', content: '@hairpinns' });

    // JSON-LD schemas
    if (schemaJSON) addScript(schemaJSON);

    // Prerender-ready marker, Puppeteer waits for this element before
    // snapshotting. Only inject when the caller signals the page is in its
    // final, indexable state (`prerenderReady !== false`). Transient loading
    // screens pass `prerenderReady={false}` so the marker only fires once the
    // async data render mounts.
    if (prerenderReady && !document.getElementById('prerender-ready-marker')) {
      const marker = document.createElement('div');
      marker.id = 'prerender-ready-marker';
      marker.style.display = 'none';
      document.body.appendChild(marker);
    }

    return () => {
      head.querySelectorAll(`[${OWN}="true"]`).forEach((el) => el.remove());
      const marker = document.getElementById('prerender-ready-marker');
      if (marker) marker.remove();
    };
  }, [
    resolvedTitle,
    resolvedDescription,
    cleanCanonical,
    cleanOgImage,
    ogImageAlt,
    ogType,
    noIndex,
    noFollow,
    hrefLang,
    schemaJSON,
    prerenderReady,
    articleModifiedTime,
  ]);

  return null;
};

export default SEOHead;
