import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ENTITY_REGISTRY } from "./entityRegistry";

const read = (path: string) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");
describe("homepage shop shelf and salon QR navigation", () => {
  it("keeps the ended Boxing Day sale shelf off the homepage", () => {
    const home = read("src/pages/Index.tsx");
    const hero = read("src/components/home/HeroHome.tsx");
    expect(home).not.toContain("BoxingDaySale");
    expect(home).not.toContain("SeasonalShopEdit");
    expect(home.indexOf("<ShopByConcern />")).toBeGreaterThan(home.indexOf("<HeroHome />"));
    expect(hero).not.toMatch(/Bond Blonde tote|What's left|limited stock|christmas-tote|christmas-hair-gifts/i);
    expect(hero).toContain("Shop hair care");
    expect(hero).toContain("Book Bangor salon");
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
