import { useEffect, useState } from "react";
import { blogSummaries, type BlogSummary } from "@/data/blogSummaries";
import { shopifyHeroFallbacks, shopifyTopicFallbacks, topicForPost } from "@/data/blogTopics";
import { readTimeFromText } from "@/lib/blogFormat";
import { isHeldClientPhoto } from "@/lib/blogPhotos";
import { getPublicBlog, publicExcerpt } from "@/lib/shopifyContent";
import { SHOPIFY_JOURNAL_START } from "@/config/journalPublication";
import { canonicalAuthorName } from "@/lib/authorName";

const topicFromTags = (tags: string[] | undefined, handle: string) => {
  const tagged = tags?.find((tag) => tag.toLowerCase().startsWith("topic:"));
  if (tagged) return tagged.slice("topic:".length);
  return shopifyTopicFallbacks[handle] || topicForPost(handle)?.slug || "everyday";
};

export function useJournalPosts() {
  const [shopifyPosts, setShopifyPosts] = useState<BlogSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicBlog("blogs").then((blog) => {
      if (!active) return;
      const legacySlugs = new Set(blogSummaries.map((post) => post.slug));
      setShopifyPosts((blog?.articles.nodes || [])
        .filter((article) => !legacySlugs.has(article.handle) && Date.parse(article.publishedAt) >= Date.parse(SHOPIFY_JOURNAL_START))
        .map((article) => {
          const fallback = shopifyHeroFallbacks[article.handle];
          const topic = topicForPost(article.handle);
          const rawImage = article.image?.url || fallback?.src || topic?.image || "";
          const image = isHeldClientPhoto(rawImage) ? (fallback?.src || topic?.image || "") : rawImage;
          const text = publicExcerpt(article.excerpt, article.contentHtml, 4000);
          return {
            slug: article.handle,
            title: article.title,
            excerpt: publicExcerpt(article.excerpt, article.contentHtml),
            image,
            imageAlt: article.image?.altText || fallback?.alt || article.title,
            date: article.publishedAt,
            author: canonicalAuthorName(article.author?.name),
            category: topic?.title || "Hair care",
            readTime: readTimeFromText(text),
            topic: topicFromTags(article.tags, article.handle),
          } as BlogSummary;
        }));
    }).catch((error) => console.error("Shopify journal unavailable:", error))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const posts = [
    ...shopifyPosts,
    ...blogSummaries.filter((post) => !post.archived).map((post) => {
      const topic = topicForPost(post.slug);
      const image = isHeldClientPhoto(post.image) ? (topic?.image || post.image) : post.image;
      return { ...post, image, category: topic?.title || post.category };
    }),
  ];

  return { posts, loading };
}
