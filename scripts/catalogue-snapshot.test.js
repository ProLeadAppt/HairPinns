import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  PUBLIC_COLLECTION_HANDLES,
  REQUIRED_CATALOGUE_PRODUCTS,
} from '../src/config/commerceNavigation.data.js';
import {
  assertCommittedCatalogue,
  catalogueSource,
  parseCommittedCatalogueSnapshot,
  readStorefrontToken,
} from './catalogue-snapshot.js';

const snapshotXml = `
<urlset>
  <url><loc>https://hairpinns.com/collections/</loc></url>
  <url>
    <loc>https://hairpinns.com/collections/juuce-botanicals/</loc>
    <lastmod>2026-11-23</lastmod>
  </url>
  <url>
    <loc>https://hairpinns.com/products/colour-&amp;-care/</loc>
    <lastmod>2026-11-23</lastmod>
    <image:image>
      <image:loc>https://cdn.shopify.com/image.jpg?a=1&amp;b=2</image:loc>
      <image:title>Colour &amp; Care</image:title>
    </image:image>
  </url>
  <url><loc>https://hairpinns.com/updates/salon-news/</loc><lastmod>2026-10-01</lastmod></url>
  <url><loc>https://hairpinns.com/blog/care-guide/</loc><lastmod>2026-09-12</lastmod></url>
</urlset>
`;

describe('storefront token names', () => {
  it('reads either Storefront token name and treats blanks as missing', () => {
    expect(readStorefrontToken({ VITE_SF_STOREFRONT_TOKEN: ' vite-token ' })).toBe('vite-token');
    expect(readStorefrontToken({ VITE_SF_STOREFRONT_TOKEN: '   ', SF_STOREFRONT_TOKEN: 'server-token' })).toBe('server-token');
    expect(readStorefrontToken({ VITE_SF_STOREFRONT_TOKEN: '', SF_STOREFRONT_TOKEN: '  ' })).toBe('');
    expect(readStorefrontToken({})).toBe('');
  });

  it('falls back to the committed catalogue snapshot when neither token is set', () => {
    expect(catalogueSource({ VITE_SF_STOREFRONT_TOKEN: '', SF_STOREFRONT_TOKEN: '' })).toMatchObject({
      source: 'committed-snapshot',
      token: '',
    });
    expect(catalogueSource({ SF_STOREFRONT_TOKEN: 'server-token' })).toMatchObject({
      source: 'storefront',
      token: 'server-token',
    });
  });
});

describe('committed catalogue snapshot', () => {
  it('keeps product, collection, update and blog URLs and ignores index pages', () => {
    expect(parseCommittedCatalogueSnapshot(snapshotXml)).toEqual({
      products: [{
        handle: 'colour-&-care',
        title: 'Colour & Care',
        updatedAt: '2026-11-23',
        collections: [],
        images: [{ url: 'https://cdn.shopify.com/image.jpg?a=1&b=2', altText: 'Colour & Care' }],
      }],
      collections: [{ handle: 'juuce-botanicals', updatedAt: '2026-11-23' }],
      updates: [{ handle: 'salon-news', publishedAt: '2026-10-01' }],
      blogArticles: [{ handle: 'care-guide', publishedAt: '2026-09-12' }],
    });
  });

  it('refuses a snapshot that cannot publish a catalogue', () => {
    expect(() => assertCommittedCatalogue(parseCommittedCatalogueSnapshot('<urlset></urlset>'))).toThrow(/no products/);
  });

  it('the committed sitemap contains the products and collections the build requires', () => {
    const catalogue = assertCommittedCatalogue(parseCommittedCatalogueSnapshot(
      readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8'),
    ));
    const productHandles = new Set(catalogue.products.map((product) => product.handle));
    const collectionHandles = new Set(catalogue.collections.map((collection) => collection.handle));

    expect(REQUIRED_CATALOGUE_PRODUCTS.map((product) => product.handle).filter((handle) => !productHandles.has(handle))).toEqual([]);
    expect(PUBLIC_COLLECTION_HANDLES.filter((handle) => !collectionHandles.has(handle))).toEqual([]);
  });
});
