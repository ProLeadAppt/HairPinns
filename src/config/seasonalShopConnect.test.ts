import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENTITY_REGISTRY } from "./entityRegistry";

const read = (path: string) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");
describe("homepage Boxing Day sale and salon QR navigation", () => {
  it("exposes the Boxing Day sale collections before the general shop shelf", () => {
    const home = read("src/pages/Index.tsx");
    const hero = read("src/components/home/HeroHome.tsx");
    const shelf = read("src/components/home/BoxingDaySale.tsx");
    expect(home.indexOf("<BoxingDaySale />")).toBeGreaterThan(home.indexOf("<HeroHome />"));
    expect(home.indexOf("<BoxingDaySale />")).toBeLessThan(home.indexOf("<ShopByConcern />"));
    expect(home).not.toContain("SeasonalShopEdit");
    expect(shelf).toContain("Boxing Day Sale");
    expect(shelf).toContain("Buy 3, Get 1 Free.");
    expect(shelf).toContain("Mix and match across Hair Pinns. Add 4 eligible items to your cart and the cheapest one is free automatically at checkout, no code needed. Plus a free mystery gift from Jena that complements your order.");
    expect(shelf).toContain("Includes single products, Poppet Locks and hair accessories. Excludes gift cards, Perfect Pony Duo and haircare packs, bundles and sets.");
    expect(shelf).toContain("Shop the Boxing Day sale");
    expect(shelf).toContain('to="/collections"');
    for (const href of [
      "/collections/juuce-botanicals",
      "/collections/pure-certified-organic-hair-care",
      "/collections/wet-brush-detanglers",
    ]) {
      expect(shelf).toContain(href);
    }
    expect(shelf).toContain("useViewportImageGate");
    expect(shelf).not.toMatch(/christmas|december shop|sold out|Bond Blonde|christmas-tote/i);
    expect(shelf).not.toContain("/products/christmas-packs");
    expect(shelf).not.toContain("/blog/christmas-hair-gifts-2026");
    expect(hero).not.toMatch(/Bond Blonde tote|What's left|limited stock|christmas-tote|christmas-hair-gifts/i);
    expect(hero).toContain("/collections/juuce-botanicals");
    expect(hero).toContain("/collections/pure-certified-organic-hair-care");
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
