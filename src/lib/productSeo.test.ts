import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { buildMetaDescription, buildMetaTitle } from "./metadata";
import { getProductSeoOverride } from "./productSeo";

describe("product SEO overrides", () => {
  it("keeps the Island Vibes title and description exact and unclipped", () => {
    const seo = getProductSeoOverride("island-vibes-self-tanning-foam");

    expect(seo).toEqual({
      title: "Island Vibes Self-Tanning Foam | Shop AU | Hair Pinns",
      description:
        "Shop Island Vibes Self-Tanning Foam at Hair Pinns. Fast-drying, streak-free self-tanning foam shipped Australia-wide with free shipping over $150.",
    });
    expect(seo?.title).toHaveLength(53);
    expect(seo?.description).toHaveLength(146);
    expect(buildMetaTitle([seo?.title])).toBe(seo?.title);
    expect(buildMetaDescription(seo?.description ?? "")).toBe(seo?.description);
    expect(`${seo?.title}${seo?.description}`).not.toMatch(/[\u2013\u2014…]|color\b/);
  });

  it("keeps the Brushworx description informative without clipping", () => {
    const seo = getProductSeoOverride("brushworx-mystique-round-brush");
    expect(seo?.description.length).toBeGreaterThan(110);
    expect(seo?.description.length).toBeLessThanOrEqual(160);
    expect(buildMetaDescription(seo?.description ?? "")).toBe(seo?.description);
  });

  it("uses Tessa's approved short-title copy for the five flagged product pages", () => {
    const expected = {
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
    } as const;

    for (const [handle, seo] of Object.entries(expected)) {
      expect(getProductSeoOverride(handle)).toEqual(seo);
      expect(seo.title.length).toBeLessThanOrEqual(60);
      expect(seo.description.length).toBeLessThanOrEqual(155);
      expect(buildMetaTitle([seo.title])).toBe(seo.title);
      expect(buildMetaDescription(seo.description)).toBe(seo.description);
    }
  });

  it("leaves unrelated products on the default metadata path", () => {
    expect(getProductSeoOverride(undefined)).toBeUndefined();
    expect(getProductSeoOverride("juuce-radiant-colour-shampoo")).toBeUndefined();

    const source = readFileSync(new URL("../pages/ProductDetail.tsx", import.meta.url), "utf8");
    expect(source).toContain("productSeo?.title ?? `${product.title} | Hair Pinns`");
    expect(source).toContain("productSeo?.description ?? buildMetaDescription(");
  });
});
