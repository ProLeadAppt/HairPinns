import { describe, expect, it } from "vitest";
import {
  extraCollectionProductHandles,
  selectPairsWellProducts,
  WEAKLY_LINKED_PRODUCT_HANDLES,
} from "./productLinkPriority";

const product = (handle: string, availableForSale = true) => ({ handle, availableForSale, title: handle });

describe("product link priority", () => {
  it("lists the eight weakly linked catalogue handles", () => {
    expect(WEAKLY_LINKED_PRODUCT_HANDLES).toHaveLength(8);
  });

  it("adds the mini detangler to tools and the hydrate bundle to Juuce", () => {
    expect(extraCollectionProductHandles("hair-tools-brushes")).toEqual(["wet-brush-mini-detangler"]);
    expect(extraCollectionProductHandles("juuce-botanicals")).toEqual(["hydrate-bundle"]);
    expect(extraCollectionProductHandles("wet-brush-detanglers")).toEqual(["wet-brush-mini-detangler"]);
  });

  it("puts weakly linked siblings first in the pairs-well shelf", () => {
    const wetBrush = [
      product("wet-brush-original-detangler"),
      product("wet-brush-pro-detangler"),
      product("wet-brush-mini-detangler"),
      product("pet-brush-by-wet-brush-pet-detangling-brushes"),
    ];
    expect(selectPairsWellProducts(wetBrush, "wet-brush-original-detangler", "wet-brush-detanglers").map((item) => item.handle)).toEqual([
      "wet-brush-mini-detangler",
      "pet-brush-by-wet-brush-pet-detangling-brushes",
      "wet-brush-pro-detangler",
    ]);
  });

  it("keeps Island Vibes tanning siblings ahead of unrelated collection items", () => {
    const islandVibes = [
      product("island-vibes-self-tanning-foam"),
      product("island-vibes-application-mit"),
      product("flyaway-serum-baby-hair-control-smooth-hair-solution"),
      product("island-vibes-fade-tan-remover"),
      product("rose-sunkiss-fix-hands-feet-face-tan-mist"),
    ];
    expect(selectPairsWellProducts(islandVibes, "island-vibes-self-tanning-foam", "island-vibes-tanning").map((item) => item.handle)).toEqual([
      "island-vibes-application-mit",
      "island-vibes-fade-tan-remover",
      "rose-sunkiss-fix-hands-feet-face-tan-mist",
    ]);
  });
});
