import { describe, expect, it } from "vitest";
import { productBrand, recommendationCollection } from "./productBrand";
describe("catalogue brand attribution", () => {
  it("uses explicit title attribution instead of the retailer", () => {
    expect(productBrand({ title: "Juuce Heat Shield", vendor: "Hair Pinns Home Hair Care" })).toBe("Juuce");
    expect(productBrand({ title: "Wet Brush Kids", vendor: "Hair Pinns" })).toBe("Wet Brush");
  });
  it("preserves a manufacturer vendor and never guesses unknown brands", () => {
    expect(productBrand({ title: "Mask", vendor: "Vitality's" })).toBe("Vitality's");
    expect(productBrand({ title: "Mini Pamper Pack", vendor: "Hair Pinns Home Hair Care" })).toBeUndefined();
    expect(productBrand({ title: "Purely special", vendor: "" })).toBeUndefined();
  });
  it("treats Rose Sunkiss as the Island Vibes line", () => {
    expect(productBrand({ title: "ROSE SUNKISS FIX - HANDS, FEET & FACE TAN MIST", vendor: "Rose Sunkiss" })).toBe("Island Vibes");
    expect(productBrand({ title: "ROSE SUNKISS FIX - HANDS, FEET & FACE TAN MIST", vendor: "  Rose   Sun Kiss  " })).toBe("Island Vibes");
    expect(recommendationCollection({ title: "ROSE SUNKISS FIX - HANDS, FEET & FACE TAN MIST", vendor: "Rose Sunkiss" })).toBe("island-vibes-tanning");
    expect(productBrand({ title: "Island Vibes Self-Tanning Foam", vendor: "Island Vibes" })).toBe("Island Vibes");
  });
  it("prefers the declared brand range over mixed gift/promotional collections", () => {
    expect(recommendationCollection({ title: "Juuce Heat Shield", vendor: "Hair Pinns", collections: { edges: [
      { node: { handle: "diy-kids-gift-packs", title: "DIY Kids Gifts" } },
      { node: { handle: "juuce", title: "Juuce Botanical Hair Care" } },
    ] } })).toBe("juuce");
    expect(recommendationCollection({ collections: { edges: [{ node: { handle: "sale" } }] } })).toBeUndefined();
  });
  it("falls back to the brand range when catalogue collections are missing", () => {
    expect(recommendationCollection({ title: "Wet Brush Original Detangler", vendor: "Wet Brush" })).toBe("wet-brush-detanglers");
    expect(recommendationCollection({ handle: "hair-pinns-gift-card", title: "Hair Pinns Gift Card", vendor: "Hair Pinns" })).toBe("hair-pinns-accessories");
    expect(recommendationCollection({ handle: "hydrate-bundle", title: "Hydrate Bundle", vendor: "Hair Pinns" })).toBe("haircare-bundles-gift-sets");
  });
});
