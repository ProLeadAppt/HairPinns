import { describe, expect, it } from "vitest";
import { blogSummaries } from "./blogSummaries";
import { blogTopics, topicByKey, topicForPost } from "./blogTopics";

const SHOPIFY_ONLY = new Set([
  "coloured-hair-care-routine",
  "how-to-use-juuce-hair-products",
  "how-to-apply-hair-finishing-products",
  "small-hair-gifts-under-30",
]);

describe("blog topics", () => {
  it("puts every live summary in exactly one topic", () => {
    const seen = new Map<string, string>();
    for (const topic of blogTopics) {
      for (const slug of topic.slugs) {
        expect(seen.has(slug), `${slug} is in ${seen.get(slug)} and ${topic.slug}`).toBe(false);
        seen.set(slug, topic.slug);
      }
    }

    for (const post of blogSummaries.filter((item) => !item.archived)) {
      expect(seen.get(post.slug), post.slug).toBeTruthy();
    }

    for (const slug of seen.keys()) {
      const local = blogSummaries.some((post) => post.slug === slug);
      expect(local || SHOPIFY_ONLY.has(slug), slug).toBe(true);
    }
  });

  it("resolves the Straight Up guide to smoothing", () => {
    expect(topicForPost("whats-a-straight-up-smoothing-treatment")?.slug).toBe("smoothing");
  });

  it("keeps the everyday topic meta description in the 110 to 155 character range", () => {
    const topic = topicByKey("everyday");
    expect(topic).toBeDefined();
    const description = (topic?.metaDescription ?? `${topic?.blurb} Written by Jena at Hair Pinns in Bangor.`).slice(0, 155);
    expect(description.length).toBeGreaterThanOrEqual(110);
    expect(description.length).toBeLessThanOrEqual(155);
    expect(description).toBe(topic?.metaDescription);
  });
});
