import { describe, expect, it } from "vitest";
import { buildMetaDescription, buildMetaTitle } from "./metadata";

describe("metadata generation", () => {
  it("normalizes whitespace and strengthens genuinely short descriptions", () => {
    expect(
      buildMetaDescription("  Smooth, healthy hair.  ", {
        suffix: "Salon-picked hair care from Jena at Hair Pinns, shipped Australia-wide.",
      }),
    ).toBe(
      "Smooth, healthy hair. Salon-picked hair care from Jena at Hair Pinns, shipped Australia-wide.",
    );
  });

  it("clips long descriptions on a sentence or clause without an ellipsis", () => {
    const result = buildMetaDescription(
      "Professional salon hair products selected by Jena for colour care, smoothing, hydration and everyday styling across Australia with practical advice for every routine.",
      { maxLength: 120 },
    );

    expect(result.length).toBeGreaterThanOrEqual(110);
    expect(result.length).toBeLessThanOrEqual(120);
    expect(result).not.toMatch(/…/);
    expect(result).not.toMatch(/\s$/);
    expect(result.endsWith("across")).toBe(true);
  });

  it("does not stop at a short opening sentence when later copy still fits", () => {
    const result = buildMetaDescription(
      "Meet Jena, founder and hairdresser at Hair Pinns in Bangor. Behind the chair since 2009, with honest advice on colour, smoothing, cuts, and professional hair care.",
    );

    expect(result.length).toBeGreaterThanOrEqual(110);
    expect(result.length).toBeLessThanOrEqual(155);
    expect(result).not.toMatch(/…/);
    expect(result.endsWith("cuts")).toBe(true);
  });

  it("shortens a brand suffix instead of cutting it", () => {
    const title = buildMetaTitle(
      ["Mid-Length Straight Up Smoothing Treatment | Hair Pinns Bangor NSW"],
    );

    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).toBe("Mid-Length Straight Up Smoothing Treatment | Hair Pinns");
    expect(title).not.toMatch(/…|Hair Pinns Ban/);
  });

  it("drops the brand when the page part needs the whole limit", () => {
    const title = buildMetaTitle(
      ["Hair Care Delivery to Australian Capital Territory (ACT) | Hair Pinns"],
    );

    expect(title).toBe("Hair Care Delivery to Australian Capital Territory (ACT)");
    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).not.toMatch(/…/);
  });

  it("does not repeat a suffix already present", () => {
    const source = "Hair care shipped Australia-wide.";
    expect(buildMetaDescription(source, { suffix: "Shipped Australia-wide." })).toBe(source);
  });

  it("does not append a suffix to already substantial source copy", () => {
    const source = "Jena explains how to protect coloured hair from heat, humidity and daily styling while keeping the routine practical at home.";
    expect(buildMetaDescription(source, { suffix: "Shipped Australia-wide." })).toBe(source);
  });

  it("strips emoji and long dashes from generated descriptions", () => {
    const result = buildMetaDescription(
      "Island Vibes Fade Formula ✨ Gently reduce, fade, or remove your tan with our multi-purpose foam, perfect for correcting imperfections or cleaning unwanted areas.",
    );

    expect(result).not.toMatch(/✨|\u2014|\u2013/);
    expect(result.length).toBeGreaterThanOrEqual(110);
    expect(result.length).toBeLessThanOrEqual(155);
  });

  it("replaces an em dash inside a description that still fits", () => {
    expect(
      buildMetaDescription("Restores elasticity\u2014without adding weight, and leaves hair soft and ready to style at home."),
    ).toBe("Restores elasticity, without adding weight, and leaves hair soft and ready to style at home.");
  });

  it("keeps titles within the configured limit without cutting a word", () => {
    const title = buildMetaTitle(
      ["Hairdresser Menai", "Hair Salon near Menai", "Hair Pinns"],
      { maxLength: 60 },
    );

    expect(title.length).toBeLessThanOrEqual(60);
    expect(title).toBe("Hairdresser Menai | Hair Salon near Menai | Hair Pinns");
  });
});
