/**
 * Public Online Store catalogue, used only when no Storefront token is available.
 * Prices and handles come from Shopify's public product and collection JSON.
 */
import { isRetiredProductHandle } from "@/config/retiredProducts";

const stripHtml = (value: unknown) => String(value ?? '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim();

const absoluteAssetUrl = (value: unknown) => {
  const url = String(value ?? '');
  if (url.startsWith('//')) return `https:${url}`;
  return url;
};

const amountFromCents = (value: unknown) => {
  const cents = Number(value);
  return Number.isFinite(cents) ? (cents / 100).toFixed(2) : null;
};

const amountFromDecimal = (value: unknown) => {
  if (value == null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed.toFixed(2) : null;
};

const tagsFrom = (value: unknown) => {
  if (Array.isArray(value)) return value.map((tag) => String(tag).trim()).filter(Boolean);
  return String(value ?? '').split(',').map((tag) => tag.trim()).filter(Boolean);
};

const optionNamesFrom = (options: unknown) => (Array.isArray(options) ? options : []).map((option, index) => {
  if (typeof option === 'string' && option.trim()) return option;
  if (option && typeof option === 'object' && 'name' in option && option.name) return String(option.name);
  return `Option ${index + 1}`;
});

const money = (amount: string | null) => ({ amount: amount || '0.00', currencyCode: 'AUD' });

const selectedOptionsFrom = (variant: Record<string, unknown>, optionNames: string[]) => [variant.option1, variant.option2, variant.option3]
  .flatMap((value, index) => (value ? [{ name: optionNames[index] || `Option ${index + 1}`, value: String(value) }] : []));

const imageNode = (source: { id?: unknown; url?: unknown; altText?: unknown; width?: unknown; height?: unknown }, fallbackAlt: string) => {
  const url = absoluteAssetUrl(source.url);
  if (!url) return null;
  return {
    id: source.id ? `gid://shopify/ProductImage/${source.id}` : undefined,
    url,
    altText: source.altText || fallbackAlt,
    width: source.width,
    height: source.height,
  };
};

const mapVariant = (
  variant: Record<string, unknown>,
  optionNames: string[],
  amount: (value: unknown) => string | null,
) => ({
  id: `gid://shopify/ProductVariant/${variant.id}`,
  title: variant.title || 'Default Title',
  sku: variant.sku || null,
  barcode: variant.barcode || null,
  availableForSale: Boolean(variant.available),
  requiresShipping: variant.requires_shipping !== false,
  price: money(amount(variant.price)),
  compareAtPrice: variant.compare_at_price == null || variant.compare_at_price === ''
    ? null
    : money(amount(variant.compare_at_price)),
  selectedOptions: selectedOptionsFrom(variant, optionNames),
  image: variant.featured_image && typeof variant.featured_image === 'object'
    ? imageNode({
      id: (variant.featured_image as { id?: unknown }).id,
      url: (variant.featured_image as { src?: unknown }).src,
      altText: (variant.featured_image as { alt?: unknown }).alt,
    }, String(variant.title || ''))
    : null,
});

const productShell = (
  product: Record<string, unknown>,
  variants: ReturnType<typeof mapVariant>[],
  images: Array<NonNullable<ReturnType<typeof imageNode>>>,
  minAmount: string | null,
  maxAmount: string | null,
  compareAmount: string | null,
) => ({
  id: `gid://shopify/Product/${product.id}`,
  title: product.title,
  handle: product.handle,
  description: stripHtml(product.description || product.body_html),
  descriptionHtml: String(product.description || product.body_html || ''),
  availableForSale: variants.some((variant) => variant.availableForSale),
  vendor: product.vendor || '',
  productType: product.type || product.product_type || '',
  tags: tagsFrom(product.tags),
  collections: { edges: [] },
  priceRange: {
    minVariantPrice: money(minAmount),
    maxVariantPrice: money(maxAmount),
  },
  compareAtPriceRange: {
    minVariantPrice: money(compareAmount),
  },
  images: { edges: images.map((node) => ({ node })) },
  variants: {
    edges: variants.map((node) => ({ node })),
    pageInfo: { hasNextPage: false },
  },
});

export function mapAjaxProduct(product: Record<string, unknown> | null | undefined) {
  if (!product?.id || !product.handle || !Array.isArray(product.variants) || product.variants.length === 0) return null;
  const optionNames = optionNamesFrom(product.options);
  const variants = product.variants.map((variant) => mapVariant(variant as Record<string, unknown>, optionNames, amountFromCents));
  const media = Array.isArray(product.media) ? product.media : [];
  const images = media
    .filter((item) => item && typeof item === 'object' && (!(item as { media_type?: string }).media_type || (item as { media_type?: string }).media_type === 'image'))
    .flatMap((item) => {
      const mediaItem = item as { id?: unknown; src?: unknown; alt?: unknown; width?: unknown; height?: unknown };
      const node = imageNode({ id: mediaItem.id, url: mediaItem.src, altText: mediaItem.alt, width: mediaItem.width, height: mediaItem.height }, String(product.title || ''));
      return node ? [node] : [];
    });
  const fallbackImages = images.length > 0 ? images : (Array.isArray(product.images) ? product.images : []).flatMap((image) => {
    const node = imageNode({ url: image }, String(product.title || ''));
    return node ? [node] : [];
  });
  return productShell(
    product,
    variants,
    fallbackImages,
    amountFromCents(product.price_min ?? product.price),
    amountFromCents(product.price_max ?? product.price),
    amountFromCents(product.compare_at_price_min ?? product.compare_at_price),
  );
}

export function mapPublicCollectionProduct(product: Record<string, unknown> | null | undefined) {
  if (!product?.id || !product.handle || !Array.isArray(product.variants) || product.variants.length === 0) return null;
  const optionNames = optionNamesFrom(product.options);
  const variants = product.variants.map((variant) => mapVariant(variant as Record<string, unknown>, optionNames, amountFromDecimal));
  const images = (Array.isArray(product.images) ? product.images : []).flatMap((image) => {
    if (!image || typeof image !== 'object') return [];
    const source = image as { id?: unknown; src?: unknown; alt?: unknown; width?: unknown; height?: unknown };
    const node = imageNode({ id: source.id, url: source.src, altText: source.alt, width: source.width, height: source.height }, String(product.title || ''));
    return node ? [node] : [];
  });
  const prices = variants.map((variant) => Number(variant.price.amount)).filter((price) => Number.isFinite(price));
  const comparePrices = variants
    .map((variant) => (variant.compareAtPrice ? Number(variant.compareAtPrice.amount) : null))
    .filter((price): price is number => price != null && Number.isFinite(price));
  return productShell(
    product,
    variants,
    images,
    prices.length ? Math.min(...prices).toFixed(2) : null,
    prices.length ? Math.max(...prices).toFixed(2) : null,
    comparePrices.length ? Math.min(...comparePrices).toFixed(2) : null,
  );
}

export function mapPublicCollection(collection: Record<string, unknown> | null | undefined, products: unknown[]) {
  if (!collection?.id || !collection.handle) return null;
  const edges = (Array.isArray(products) ? products : [])
    .map((product) => mapPublicCollectionProduct(product as Record<string, unknown>))
    .filter((product): product is NonNullable<typeof product> => Boolean(product))
    .filter((product) => !isRetiredProductHandle(String(product.handle || "")))
    .map((node) => ({ node }));
  const image = collection.image && typeof collection.image === 'object'
    ? imageNode({
      id: (collection.image as { id?: unknown }).id,
      url: (collection.image as { src?: unknown }).src,
      altText: (collection.image as { alt?: unknown }).alt,
      width: (collection.image as { width?: unknown }).width,
      height: (collection.image as { height?: unknown }).height,
    }, String(collection.title || ''))
    : null;
  return {
    id: `gid://shopify/Collection/${collection.id}`,
    title: collection.title,
    handle: collection.handle,
    description: stripHtml(collection.description),
    descriptionHtml: String(collection.description || ''),
    image,
    products: {
      edges,
      pageInfo: { hasNextPage: false, endCursor: null },
    },
  };
}
