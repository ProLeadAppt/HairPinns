import { describe, expect, it, vi } from 'vitest';
import {
  indexableCommerceNoindexIssue,
  isOmittedCatalogueRoute,
  missingCommittedHandles,
  omittedCatalogueRoute,
  productHandlesInText,
  productHandlesReferencedInSource,
  warnMissingCommittedHandles,
} from './catalogue-handles.js';
import { commercePrerenderIssue } from './prerender-retry.mjs';

describe('committed catalogue handles missing from the Storefront API', () => {
  it('finds the removed festive finish handle in site source', () => {
    expect(productHandlesReferencedInSource()).toContain('festive-finish-gift-set-duo');
  });

  it('ignores another shop\'s product URL', () => {
    expect(productHandlesInText('See [Olaplex](https://olaplex.com/products/olaplex-n-3plus) and [ours](/products/juuce-heat-shield).')).toEqual(['juuce-heat-shield']);
  });

  it('keeps underscores in a Shopify handle', () => {
    expect(productHandlesInText('href: "/products/untitled-sep30_09-20-43"')).toEqual(['untitled-sep30_09-20-43']);
  });

  it('reports only handles the API did not return', () => {
    expect(missingCommittedHandles(
      ['christmas-packs', 'festive-finish-gift-set-duo', 'pure-christmas-packs-2025'],
      ['christmas-packs', 'pure-christmas-packs-2025'],
    )).toEqual(['festive-finish-gift-set-duo']);
  });

  it('warns and leaves the missing handle out of the sitemap route', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const missing = missingCommittedHandles(['festive-finish-gift-set-duo'], []);
    warnMissingCommittedHandles('sitemap', 'product', missing);
    const sitemapRoutes = ['christmas-packs'].map((handle) => `/products/${handle}/`);

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('festive-finish-gift-set-duo'));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('Leaving it out of sitemap.xml'));
    expect(sitemapRoutes).not.toContain('/products/festive-finish-gift-set-duo/');
    expect(omittedCatalogueRoute('product', missing[0])).toBe('/products/festive-finish-gift-set-duo');
    warn.mockRestore();
  });

  it('builds the unavailable noindex page for a missing handle and still rejects a returned noindex product', () => {
    const html = '<meta name="robots" content="noindex, follow"><h1>Product not found</h1>';
    const omitted = ['/products/festive-finish-gift-set-duo'];

    expect(isOmittedCatalogueRoute('/products/festive-finish-gift-set-duo/', omitted)).toBe(true);
    expect(commercePrerenderIssue('/products/festive-finish-gift-set-duo', html, omitted)).toBeNull();
    expect(indexableCommerceNoindexIssue('/products/festive-finish-gift-set-duo/', true, omitted)).toBeNull();

    expect(commercePrerenderIssue('/products/live-product', html, omitted)).toContain('published product rendered noindex');
    expect(indexableCommerceNoindexIssue('/products/live-product', true, omitted)).toBe('published product is noindex');
    expect(indexableCommerceNoindexIssue('/collections/live-collection', true, omitted)).toBe('published collection is noindex');
  });
});
