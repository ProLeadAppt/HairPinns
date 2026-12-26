import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getCollectionFAQs } from "./collectionFAQs";

const post = (slug: string) => readFileSync(new URL(`./blog-posts/${slug}.tsx`, import.meta.url), "utf8");

describe("Hair Pinns search-intent recovery", () => {
  it("recommends verified sulphate-free options for distinct needs", () => {
    const source = post("sulfate-free-shampoo-australia");
    expect(source).toContain("juucehair.com/products/radiant-colour-shampoo");
    expect(source).toContain("/products/aromaganic-pmint-hair-scalp-renewal-shampoo/");
    expect(source).toContain("/products/juuce-radiant-colour-shampoo/");
    expect(source).toContain("/blog/best-shampoo-colour-treated-hair-australia/");
  });
  it("keeps the leave-in conditioner SERP title complete and under 58 characters", () => {
    const source = post("when-do-i-use-a-leave-in-conditioner");
    expect(source).toContain('seoTitle: "When Do I Use a Leave-In Conditioner? | Hair Pinns"');
    expect("When Do I Use a Leave-In Conditioner? | Hair Pinns".length).toBeLessThanOrEqual(58);
    expect(source).toContain(
      'metaDescription: "When should you use a leave-in conditioner? Apply it on damp hair after washing for slip, moisture and frizz control. A Bangor stylist\'s honest guide."',
    );
  });
  it("answers shampoo and conditioner intent without fixed bundle prices", () => {
    const source = post("best-shampoo-colour-treated-hair-australia");
    expect(source).toContain('seoTitle: "Best Shampoo for Coloured Hair in Australia | Hair Pinns"');
    expect(source).not.toContain("Best Colour-Safe Shampoo for Coloured Hair");
    expect(source).toContain("/products/juuce-radiant-colour-conditioner");
    expect(source).toContain("sold separately");
  });
  it("does not repeat conflicting foil pricing or promise included toner", () => {
    const source = post("how-much-full-head-foils-cost-sydney");
    expect(source).not.toMatch(/\$\s*\d+/);
    expect(source).toContain("toner is not included");
    expect(source).toContain("/services/foil-packages/full-head-foils-package/");
    expect(source).toContain("/booking/");
  });
  it("has specific Island Vibes FAQs without guarantees", () => {
    const faqs = getCollectionFAQs("island-vibes-tanning");
    expect(faqs).toHaveLength(2);
    expect(JSON.stringify(faqs)).toContain("Deep Banging Bronze");
    expect(JSON.stringify(faqs)).not.toContain("streak-free");
  });
});
