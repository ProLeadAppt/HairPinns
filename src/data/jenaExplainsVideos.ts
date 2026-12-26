export type JenaExplainsVideo = {
  src: string;
  poster: string;
  title: string;
  aspect: "9:16" | "16:9";
};

/** Add a product handle here when Jena records a clip. Empty entries stay hidden. */
export const PRODUCT_JENA_VIDEOS: Record<string, JenaExplainsVideo> = {};

/** Add a blog slug here when a matching clip is ready. Empty entries stay hidden. */
export const BLOG_JENA_VIDEOS: Record<string, JenaExplainsVideo> = {};

export const productJenaVideo = (handle?: string) =>
  handle ? PRODUCT_JENA_VIDEOS[handle] : undefined;

export const blogJenaVideo = (slug?: string) =>
  slug ? BLOG_JENA_VIDEOS[slug] : undefined;
