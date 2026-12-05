// The 26 November and 3 December 2026 crawls found these first-party Shopify product
// master images oversized. Keep the original asset and version, but use a
// bounded derivative for SEO image discovery. Visible gallery remains unchanged.
const OVERSIZED_IMAGE_IDS = new Map([
  ['D7229097-061F-44DC-B88D-E012559483EB.jpg', 1200],
  ['8AF44DF6-A833-4960-8B0E-597A4AAA5D75.jpg', 1200],
  ['C35D48C5-0045-44BB-A832-3D273574ED03.jpg', 1200],
  // This PNG still exceeds 1 MB at width=1200; the 800px derivative is 650 KB.
  ['juuce-haircare-product-new-repair-1-minute-restore-and-rebond-treatment-150ml-hair-pinns.png', 800],
]);

export function auditImageUrl(value) {
  if (typeof value !== 'string') return value;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.hostname !== 'cdn.shopify.com' ||
        !url.pathname.startsWith('/s/files/1/0691/6079/6341/files/') ||
        !OVERSIZED_IMAGE_IDS.has(url.pathname.split('/').at(-1))) return value;
    const maxWidth = OVERSIZED_IMAGE_IDS.get(url.pathname.split('/').at(-1));
    const width = Number(url.searchParams.get('width'));
    if (!Number.isFinite(width) || width <= 0 || width > maxWidth) {
      url.searchParams.set('width', String(maxWidth));
    }
    return url.toString();
  } catch {
    return value;
  }
}
