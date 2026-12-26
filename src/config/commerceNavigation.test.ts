import { describe, expect, it } from "vitest";
import {
  CHRISTMAS_PRODUCTS,
  DIY_KIDS_GIFTS,
  FEATURED_BRANDS,
  HIDDEN_COLLECTION_HANDLES,
  KIDS_AND_ACCESSORIES,
  PUBLIC_COLLECTION_HANDLES,
  SECONDARY_BRANDS,
  SHOP_BY_BRAND,
  SHOP_BY_PRODUCT,
  SHOP_TAXONOMY,
} from "./commerceNavigation";

describe("commerce navigation taxonomy", () => {
  it("offers the three approved shop bands in order", () => {
    expect(SHOP_TAXONOMY.map((group) => group.id)).toEqual(["hair-need", "brand", "kids"]);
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
    expect(SHOP_BY_BRAND.map((brand) => brand.name)).toEqual([
      "Juuce",
      "Pure",
      "QIQI",
      "Aromaganic",
      "Wet Brush",
      "Brushworx",
      "Silver Bullet",
      "Island Vibes",
    ]);
    expect(FEATURED_BRANDS).toEqual(SHOP_BY_BRAND);
    expect(SECONDARY_BRANDS).toEqual([]);
    expect(SHOP_TAXONOMY.find(group => group.id === "brand")?.destinations).toEqual(FEATURED_BRANDS);
    expect(FEATURED_BRANDS.some((brand) => brand.name === "Rose Sunkiss")).toBe(false);
    expect(FEATURED_BRANDS.find(brand => brand.name === "Brushworx")).toMatchObject({ href: "/products/brushworx-mystique-round-brush" });
    expect(FEATURED_BRANDS.find(brand => brand.name === "Silver Bullet")).toMatchObject({ href: "/collections/hair-tools-brushes" });
    expect(PUBLIC_COLLECTION_HANDLES).not.toContain("brushworx-mystique-round-brush");
    expect(PUBLIC_COLLECTION_HANDLES).not.toContain("untitled-sep30_09-20-43");
  });

  it("keeps Hair Accessories once under Kids and Accessories", () => {
    expect(KIDS_AND_ACCESSORIES.map((item) => item.name)).toEqual([
      "Poppet Locks",
      "The Perfect Pony",
      "Hair Accessories",
      "Kids gifts",
    ]);
    expect(KIDS_AND_ACCESSORIES.find((item) => item.name === "Hair Accessories")).toMatchObject({
      handle: "hair-pinns-accessories",
      href: "/collections/hair-pinns-accessories",
    });
    expect(PUBLIC_COLLECTION_HANDLES).toContain("hair-pinns-accessories");
    expect(SHOP_BY_PRODUCT.some((item) => item.handle === "hair-pinns-accessories")).toBe(false);
  });

  it("keeps product type collections public for the collection filter bar", () => {
    expect(SHOP_BY_PRODUCT.map((item) => item.name)).toEqual([
      "Shampoo & Conditioner",
      "Treatments & Masks",
      "Styling",
      "Tools & Brushes",
      "Bundles",
    ]);
    for (const handle of ["shampoo-conditioners", "hair-treatments-masks", "hair-styling-products", "hair-tools-brushes", "haircare-bundles-gift-sets"]) {
      expect(PUBLIC_COLLECTION_HANDLES).toContain(handle);
    }
  });

  it("keeps Jena's build-your-own kids collection in required public discovery", () => {
    expect(DIY_KIDS_GIFTS.href).toBe("/collections/diy-kids-gift-packs");
    expect(PUBLIC_COLLECTION_HANDLES).toContain(DIY_KIDS_GIFTS.handle);
  });

  it("keeps sold-out Christmas pack handles in the prerender check", () => {
    expect(CHRISTMAS_PRODUCTS.map((product) => product.href)).toEqual([
      "/products/christmas-packs",
      "/products/pure-christmas-packs-2025",
    ]);
  });
});
