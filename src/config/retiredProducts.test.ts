import { describe, expect, it } from "vitest";
import {
  RETIRED_PRODUCT_HANDLES,
  excludeRetiredProductEdges,
  isRetiredProductHandle,
  retiredProductRedirect,
} from "./retiredProducts";

describe("retired products", () => {
  it("treats the live Pure Walnut Scrub product as active", () => {
    expect(isRetiredProductHandle("walnut-scrub-hair-scalp-pre-wash-treatment")).toBe(false);
    expect(isRetiredProductHandle("christmas-packs")).toBe(true);
    expect(RETIRED_PRODUCT_HANDLES.size).toBe(11);
    expect(isRetiredProductHandle("untitled-sep30_09-20-43")).toBe(true);
    expect(isRetiredProductHandle("juuce-christmas-tote-pack-hydrate")).toBe(true);
  });

  it("sends retired product handles to the live collection destinations", () => {
    expect(retiredProductRedirect("christmas-packs")).toBe("/collections/haircare-bundles-gift-sets/");
    expect(retiredProductRedirect("mother-s-day-pamper-pack")).toBe("/collections/");
    expect(retiredProductRedirect("juuce-christmas-tote-pack-hydrate")).toBe("/collections/");
    expect(retiredProductRedirect("untitled-sep30_09-20-43")).toBe("/collections/hair-tools-brushes/");
    expect(retiredProductRedirect("walnut-scrub-hair-scalp-pre-wash-treatment")).toBeNull();
  });

  it("drops retired Shopify edges from catalogue lists", () => {
    expect(
      excludeRetiredProductEdges([
        { node: { handle: "juuce-deep-cleanse-shampoo" } },
        { node: { handle: "walnut-scrub-hair-scalp-pre-wash-treatment" } },
        { node: { handle: "christmas-packs" } },
        { node: { handle: "juuce-smooth-protect-duo" } },
      ]),
    ).toEqual([
      { node: { handle: "juuce-deep-cleanse-shampoo" } },
      { node: { handle: "walnut-scrub-hair-scalp-pre-wash-treatment" } },
    ]);
  });
});
