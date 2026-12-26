/**
 * Canonical customer-facing catalogue taxonomy.
 *
 * This file is deliberately plain JavaScript so both the browser bundle and
 * Node-based sitemap/prerender tooling can consume the same policy.
 */
export const SHOP_BY_HAIR_NEED = [
  {
    name: "Frizz Control",
    shortName: "Frizz",
    handle: "frizz-free-must-haves",
    href: "/collections/frizz-free-must-haves",
    description: "Smoothing care for humidity, flyaways and rough ends.",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/DAA9BE23-75CA-4B08-8C44-F572D7EA7DB9.jpg?v=1747084029",
  },
  {
    name: "Heat Protection",
    shortName: "Heat",
    handle: "heat-protection",
    href: "/collections/heat-protection",
    description: "Protection for blow-dries, hot tools and summer sun.",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-042.jpg?v=1744250283",
  },
  {
    name: "Blonde Care",
    shortName: "Blonde",
    handle: "blonde-bombshells",
    href: "/collections/blonde-bombshells",
    description: "Purple care, repair and shine for lighter hair.",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-057.jpg?v=1744178135",
  },
  {
    name: "Fine & Flat Hair",
    shortName: "Fine hair",
    handle: "pump-up-the-volume",
    href: "/collections/pump-up-the-volume",
    description: "Lightweight care for body, lift and fuller-looking hair.",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-067.jpg?v=1744178179",
  },
  {
    name: "Curly Hair",
    shortName: "Curls",
    handle: "curly-girlys",
    href: "/collections/curly-girlys",
    description: "Moisture and definition for waves, curls and coils.",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-011.jpg?v=1744178942",
  },
  {
    name: "Scalp Care",
    shortName: "Scalp",
    handle: "scalp-health-care",
    href: "/collections/scalp-health-care",
    description: "A clearer path to shampoos and treatments for scalp care.",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Pure-034.jpg?v=1744176510",
  },
  {
    name: "Colour-Treated Hair",
    shortName: "Colour care",
    handle: "colour-treated-hair",
    href: "/collections/colour-treated-hair",
    description: "Care selected to support coloured hair between appointments.",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-091.jpg?v=1747026587",
  },
];

export const SHOP_BY_PRODUCT = [
  { name: "Shampoo & Conditioner", shortName: "Wash care", handle: "shampoo-conditioners", href: "/collections/shampoo-conditioners", description: "Build the right wash-day routine for your hair.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-091.jpg?v=1747026587" },
  { name: "Treatments & Masks", shortName: "Treatments", handle: "hair-treatments-masks", href: "/collections/hair-treatments-masks", description: "Targeted care for hydration, repair and strength.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Pure-034.jpg?v=1744176510" },
  { name: "Styling", shortName: "Styling", handle: "hair-styling-products", href: "/collections/hair-styling-products", description: "Finish, hold, smooth and protect your style.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-042.jpg?v=1744250283" },
  { name: "Tools & Brushes", shortName: "Tools", handle: "hair-tools-brushes", href: "/collections/hair-tools-brushes", description: "Detangling brushes and practical styling tools.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Accessories-016.jpg?v=1746738998" },
  { name: "Bundles", shortName: "Bundles", handle: "haircare-bundles-gift-sets", href: "/collections/haircare-bundles-gift-sets", description: "Gift packs and ready-made hair care pairings.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-118.jpg?v=1747030560" },
];

export const SHOP_BY_BRAND = [
  { name: "Juuce", shortName: "Juuce", handle: "juuce-botanicals", href: "/collections/juuce-botanicals", description: "Australian professional hair care for everyday results.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-091.jpg?v=1747026587" },
  { name: "Pure", shortName: "Pure", handle: "pure-certified-organic-hair-care", href: "/collections/pure-certified-organic-hair-care", description: "Certified organic hair care selected for the salon shelf.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Pure-034.jpg?v=1744176510" },
  { name: "QIQI", shortName: "QIQI", handle: "qiqi", href: "/collections/qiqi", description: "Professional smoothing and home-care products.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/DAA9BE23-75CA-4B08-8C44-F572D7EA7DB9.jpg?v=1747084029" },
  { name: "Aromaganic", shortName: "Aromaganic", handle: "aromaganic", href: "/collections/aromaganic", description: "Professional hair care for colour, moisture and styling.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Aromaganics-14.jpg?v=1746832701" },
  { name: "Wet Brush", shortName: "Wet Brush", handle: "wet-brush-detanglers", href: "/collections/wet-brush-detanglers", description: "Detangling brushes for wet or dry hair.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Accessories-016.jpg?v=1746738998" },
  { name: "Brushworx", shortName: "Brushworx", handle: "brushworx-mystique-round-brush", href: "/products/brushworx-mystique-round-brush", description: "Round brushes for blow-drying and styling, in four sizes.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/20882.jpg?v=1794968199" },
  { name: "Silver Bullet", shortName: "Silver Bullet", handle: "hair-tools-brushes", href: "/collections/hair-tools-brushes", description: "City Chic straightening and heated styling tools.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/3E48B843-2196-4CBA-9AE2-D8FDC70D1F46.png?v=1790724950" },
  { name: "Island Vibes", shortName: "Island Vibes", handle: "island-vibes-tanning", href: "/collections/island-vibes-tanning", description: "Self-tanning foams, mists and tools for an even glow.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/IslandVibesTanningDeepBangingBronzeDIYFoam.webp?v=1742170894" },
];

export const KIDS_AND_ACCESSORIES = [
  { name: "Poppet Locks", shortName: "Poppet Locks", handle: "poppet-locks-reuseable-hair-extension-ponytails", href: "/collections/poppet-locks-reuseable-hair-extension-ponytails", description: "Reusable coloured ponytails and playful hair extensions.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/98599680-F876-44FB-8AF2-687C0FC9176F.jpg?v=1746739385" },
  { name: "The Perfect Pony", shortName: "Perfect Pony", handle: "the-perfect-pony-hair", href: "/collections/the-perfect-pony-hair", description: "Ponytail pieces and styling options.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/A96B9D56-5A54-458F-9D5C-DAF26AF03C8C.jpg?v=1753072697" },
  { name: "Hair Accessories", shortName: "Accessories", handle: "hair-pinns-accessories", href: "/collections/hair-pinns-accessories", description: "Hair accessories selected by Jena.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/1FB984E5-CDC3-4326-A645-C1F8B79F57FE.jpg?v=1746873506" },
  { name: "Kids gifts", shortName: "Kids gifts", handle: "diy-kids-gift-packs", href: "/collections/diy-kids-gift-packs", description: "Build a kids gift selection from the salon shelf.", image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/98599680-F876-44FB-8AF2-687C0FC9176F.jpg?v=1746739385" },
];

export const FEATURED_BRANDS = SHOP_BY_BRAND;
export const SECONDARY_BRANDS = [];

export const SHOP_TAXONOMY = [
  { id: "hair-need", label: "Hair Goal", heading: "Shop by Hair Goal", description: "Start with what you want your hair care to help with.", destinations: SHOP_BY_HAIR_NEED },
  { id: "brand", label: "Brand", heading: "Shop by Brand", description: "Browse the professional ranges Jena trusts.", destinations: SHOP_BY_BRAND, secondaryDestinations: SECONDARY_BRANDS },
  { id: "kids", label: "Kids & Accessories", heading: "Kids & Accessories", description: "Ponytails, accessories, and kids gifts.", destinations: KIDS_AND_ACCESSORIES },
];

// Catalogue handles that must stay prerendered. Not a "still for sale" list.
// Jena, 17 December 2026: these Christmas packs are sold out. Do not promote them as available.
export const CHRISTMAS_PRODUCTS = [
  { name: "Juuce Christmas Packs", handle: "christmas-packs", href: "/products/christmas-packs" },
  { name: "Pure Christmas Packs", handle: "pure-christmas-packs-2025", href: "/products/pure-christmas-packs-2025" },
];

// Hard-fail list for sitemap and prerender. Empty while seasonal packs can leave Shopify.
export const REQUIRED_CATALOGUE_PRODUCTS = [];

export const DIY_KIDS_GIFTS = {
  name: "Build a kids gift selection",
  handle: "diy-kids-gift-packs",
  href: "/collections/diy-kids-gift-packs",
};

export const HIDDEN_COLLECTION_HANDLES = [
  "hair-care-must-haves-sale-items",
  "free-extra-eligible",
  "free-extra-gifts",
  "best-sellers-march",
  "jenas-daily-trio",
  "hair-pinns-homepage-picks",
];

export const PUBLIC_COLLECTION_HANDLES = [
  ...new Set([
    ...SHOP_BY_HAIR_NEED.map((destination) => destination.handle),
    ...SHOP_BY_PRODUCT.map((destination) => destination.handle),
    ...SHOP_BY_BRAND.filter((destination) => destination.href.startsWith("/collections/")).map((destination) => destination.handle),
    ...KIDS_AND_ACCESSORIES.map((destination) => destination.handle),
    DIY_KIDS_GIFTS.handle,
  ]),
];

export const isPublicCollectionHandle = (handle) =>
  Boolean(handle) && !HIDDEN_COLLECTION_HANDLES.includes(handle);
