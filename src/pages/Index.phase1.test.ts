import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL("../../" + path, import.meta.url), "utf8");

describe("Phase 1 homepage and navigation", () => {
  it("keeps Boxing Day, moves guides up, and adds the Straight Up spotlight", () => {
    const home = read("src/pages/Index.tsx");
    expect(home).toContain("<BoxingDaySale />");
    expect(home.indexOf("<BestSellers />")).toBeLessThan(home.indexOf("<BlogTrio />"));
    expect(home.indexOf("<BlogTrio />")).toBeLessThan(home.indexOf("<StraightUpSpotlight />"));
    expect(home.indexOf("<StraightUpSpotlight />")).toBeLessThan(home.indexOf("<JenaPromise />"));
  });

  it("puts a Fresha and Google trust bar above a text-first mobile hero", () => {
    const hero = read("src/components/home/HeroHome.tsx");
    const trust = read("src/components/home/HeroTrustBar.tsx");
    expect(hero.indexOf("<HeroTrustBar />")).toBeLessThan(hero.indexOf("<h1"));
    expect(hero).toContain("Shop hair care");
    expect(hero).toContain("Book the salon");
    expect(hero).toContain("order-1");
    expect(hero).not.toContain("What is Straight Up Smoothing?");
    expect(trust).toContain("fresha-venue-rating");
    expect(trust).toContain("google-venue-rating");
    expect(trust).toContain("REVIEWER_MARKS");
  });

  it("adds Straight Up Smoothing to desktop and mobile navigation", () => {
    const header = read("src/components/Header.tsx");
    expect(header).toContain("Straight Up Smoothing");
    expect(header).toContain("/services/smoothing/mid-length-straight-up-smoothing");
  });

  it("uses a two-column mobile hair-need grid", () => {
    const shop = read("src/components/home/ShopByConcern.tsx");
    expect(shop).toContain("grid grid-cols-2");
    expect(shop).not.toContain("snap-x");
    expect(shop).not.toContain("overflow-x-auto");
  });
});
