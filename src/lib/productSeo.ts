import { FREE_SHIPPING_THRESHOLD_DISPLAY } from "@/config/shippingConfig";

export interface ProductSeoOverride {
  title: string;
  description: string;
}

const PRODUCT_SEO_OVERRIDES: Record<string, ProductSeoOverride> = {
  "brushworx-mystique-round-brush": {
    title: "Brushworx Mystique Round Brush | Hair Pinns",
    description: "Shop the Brushworx Mystique Round Brush for blow-drying and styling. Choose from Small, Medium, Large or Extra Large at Hair Pinns, Australia.",
  },
  "island-vibes-self-tanning-foam": {
    title: "Island Vibes Self-Tanning Foam | Shop AU | Hair Pinns",
    description: `Shop Island Vibes Self-Tanning Foam at Hair Pinns. Fast-drying, streak-free self-tanning foam shipped Australia-wide with free shipping over ${FREE_SHIPPING_THRESHOLD_DISPLAY}.`,
  },
  "qiqi-masque": {
    title: "Qiqi Masque Deep Conditioning Hair Treatment | Hair Pinns",
    description: "Qiqi Masque is a rich, intensive hair treatment for dry, damaged or chemically treated hair. Picked by Jena at Hair Pinns in Bangor. Shop online.",
  },
  "toner-masks": {
    title: "Toner Masks for Blonde and Coloured Hair | Hair Pinns",
    description: "Toner Masks refresh, tone and condition colour-treated or blonde hair in one step, and help neutralise brassiness between salon visits. Hair Pinns, Bangor.",
  },
  "qiqi-shampoo": {
    title: "Qiqi Shampoo 300ml for Straightened Hair | Hair Pinns",
    description: "Qiqi Shampoo 300ml gently cleanses without harsh sulfates and helps maintain straightened or treated hair. Picked by Jena at Hair Pinns in Bangor.",
  },
  "hydrate-bundle": {
    title: "Hydrate Bundle with Juuce Hyaluronic Hydrate | Hair Pinns",
    description: "The Hydrate Bundle pairs Juuce Hyaluronic Hydrate Shampoo and Conditioner with Reviva Foam and Super Soft Mask for dry, thirsty hair. Hair Pinns, Bangor.",
  },
  "qiqi-conditioner": {
    title: "Qiqi Conditioner 300ml for Smooth, Soft Hair | Hair Pinns",
    description: "Qiqi Conditioner 300ml hydrates and detangles without buildup, and helps maintain straightening treatments. Picked by Jena at Hair Pinns in Bangor.",
  },
};

/** Optional per-handle title and description. Missing handles keep the default product metadata. */
export const getProductSeoOverride = (handle: string | undefined): ProductSeoOverride | undefined =>
  handle ? PRODUCT_SEO_OVERRIDES[handle] : undefined;
