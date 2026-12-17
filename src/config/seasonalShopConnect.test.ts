import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENTITY_REGISTRY } from "./entityRegistry";

const read = (path: string) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");
describe("homepage seasonal collection and salon QR navigation", () => {
  it("exposes Jena's requested seasonal shopping destinations before the general shop shelf", () => {
    const home = read("src/pages/Index.tsx");
    const shelf = read("src/components/home/SeasonalShopEdit.tsx");
    expect(home.indexOf("<SeasonalShopEdit />")).toBeGreaterThan(home.indexOf("<HeroHome />"));
    expect(home.indexOf("<SeasonalShopEdit />")).toBeLessThan(home.indexOf("<ShopByConcern />"));
    for (const handle of ["juuce-christmas-tote-pack-hydrate", "brushworx-mystique-round-brush", "wet-brush-original-detangler"]) {
      expect(shelf).toContain("/products/" + handle);
    }
    expect(shelf).toContain("/blog/christmas-hair-gifts-2026");
    expect(shelf).not.toContain("/products/christmas-packs");
    expect(shelf).toContain("sold out");
    expect(shelf).toContain("Limited stock");
    expect(shelf).toContain("/collections/hair-tools-brushes");
    expect(shelf).toContain("/collections/haircare-bundles-gift-sets");
    expect(shelf).toContain("useViewportImageGate");
    expect(shelf).not.toMatch(/\$\d|only \d left|guaranteed|in stock/i);
  });

  it("routes the four QR choices straight to the official destinations without filters", () => {
    const hub = read("public/connect/index.html");
    expect([...hub.matchAll(/<a class="choice" href="([^"]+)"/g)].map((match) => match[1])).toEqual([
      ENTITY_REGISTRY.profiles.facebook,
      ENTITY_REGISTRY.profiles.instagram,
      `${ENTITY_REGISTRY.site.url}/`,
      ENTITY_REGISTRY.profiles.google.reviewUrl,
    ]);
    expect(hub).toContain("All feedback is welcome.");
    expect(hub).toContain('name="robots" content="noindex, follow"');
    expect(hub).toContain(":focus-visible");
    expect(hub).toContain("https://hairpinns.com/connect/");
    expect(hub).not.toMatch(/<script|<form|<input|localStorage|sessionStorage|utm_|five.star|5.star|positive review|discount|reward/i);
  });
});
