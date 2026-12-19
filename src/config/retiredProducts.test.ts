import { describe, expect, it } from "vitest";
import {
  RETIRED_PRODUCT_HANDLES,
  excludeRetiredProductEdges,
  isRetiredProductHandle,
} from "./retiredProducts";

describe("retired products", () => {
  it("treats the live Pure Walnut Scrub product as active", () => {
    expect(isRetiredProductHandle("walnut-scrub-hair-scalp-pre-wash-treatment")).toBe(false);
    expect(isRetiredProductHandle("christmas-packs")).toBe(true);
    expect(RETIRED_PRODUCT_HANDLES.size).toBe(9);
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
