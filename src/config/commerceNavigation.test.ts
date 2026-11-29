import { describe, expect, it } from "vitest";
import {
  CHRISTMAS_PRODUCTS,
  DIY_KIDS_GIFTS,
  FEATURED_BRANDS,
  HIDDEN_COLLECTION_HANDLES,
  PUBLIC_COLLECTION_HANDLES,
  SECONDARY_BRANDS,
  SHOP_TAXONOMY,
} from "./commerceNavigation";

describe("commerce navigation taxonomy", () => {
  it("offers the three approved customer paths in order", () => {
    expect(SHOP_TAXONOMY.map((group) => group.id)).toEqual(["hair-need", "product", "brand"]);
    expect(SHOP_TAXONOMY[0].destinations.map((item) => item.name)).toEqual([
      "Frizz Control",
      "Heat Protection",
      "Blonde Care",
      "Fine & Flat Hair",
      "Curly Hair",
      "Scalp Care",
      "Colour-Treated Hair",
    ]);
  });

  it("never exposes internal promotion collections as public destinations", () => {
    expect(PUBLIC_COLLECTION_HANDLES.some((handle) => HIDDEN_COLLECTION_HANDLES.includes(handle))).toBe(false);
    expect(HIDDEN_COLLECTION_HANDLES).toContain("free-extra-eligible");
    expect(HIDDEN_COLLECTION_HANDLES).toContain("hair-care-must-haves-sale-items");
  });

  it("features every customer-facing brand in the approved order", () => {
    expect(FEATURED_BRANDS.map((brand) => brand.name)).toEqual([
      "Hair Pinns",
      "Juuce",
      "Pure",
      "QIQI",
      "Aromaganic",
      "Wet Brush",
      "Island Vibes",
      "Poppet Locks",
      "The Perfect Pony",
      "Brushworx",
      "Silver Bullet",
      "Rose Sunkiss",
    ]);
    expect(SECONDARY_BRANDS).toEqual([]);
    expect(SHOP_TAXONOMY.find(group => group.id === "brand")?.destinations).toEqual(FEATURED_BRANDS);
    for (const [name, handle] of [["Brushworx", "brushworx-mystique-round-brush"], ["Silver Bullet", "untitled-sep30_09-20-43"], ["Rose Sunkiss", "rose-sunkiss-fix-hands-feet-face-tan-mist"]]) {
      expect(FEATURED_BRANDS.find(brand => brand.name === name)).toMatchObject({ href: `/products/${handle}`, image: expect.stringContaining("cdn.shopify.com") });
      expect(PUBLIC_COLLECTION_HANDLES).not.toContain(handle);
    }
  });

  it("keeps the existing Hair Pinns collection route public", () => {
    const hairPinns = FEATURED_BRANDS[0];

    expect(hairPinns).toMatchObject({
      handle: "hair-pinns-accessories",
      href: "/collections/hair-pinns-accessories",
    });
    expect(PUBLIC_COLLECTION_HANDLES).toContain("hair-pinns-accessories");
  });

  it("keeps Jena's build-your-own kids collection in required public discovery", () => {
    expect(DIY_KIDS_GIFTS.href).toBe("/collections/diy-kids-gift-packs");
    expect(PUBLIC_COLLECTION_HANDLES).toContain(DIY_KIDS_GIFTS.handle);
    expect(SHOP_TAXONOMY.flatMap(({ destinations }) => destinations).some(({ handle }) => handle === DIY_KIDS_GIFTS.handle)).toBe(false);
  });

  it("links the three seasonal products directly", () => {
    expect(CHRISTMAS_PRODUCTS.map((product) => product.href)).toEqual([
      "/products/christmas-packs",
      "/products/pure-christmas-packs-2025",
      "/products/festive-finish-gift-set-duo",
    ]);
  });
});
