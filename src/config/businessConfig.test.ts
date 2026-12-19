import { describe, expect, it } from "vitest";
import { canonicalPageUrl, canonicalSiteUrl } from "./businessConfig";

describe("canonicalPageUrl", () => {
  it("strips variant, UTM and click ids from same-site canonical URLs", () => {
    expect(
      canonicalPageUrl(
        "https://hairpinns.com/products/juuce-deep-cleanse-shampoo/?variant=123&utm_source=email&utm_medium=cpc&srsltid=abc&gclid=xyz",
      ),
    ).toBe("https://hairpinns.com/products/juuce-deep-cleanse-shampoo/");
    expect(canonicalPageUrl("/collections/juuce-botanicals?utm_campaign=spring")).toBe(
      "https://hairpinns.com/collections/juuce-botanicals/",
    );
    expect(canonicalPageUrl("/collections/?fbclid=1")).toBe("https://hairpinns.com/collections/");
  });

  it("keeps query strings on off-site URLs", () => {
    expect(canonicalPageUrl("https://cdn.shopify.com/image.jpg?v=1")).toBe(
      "https://cdn.shopify.com/image.jpg?v=1",
    );
  });
});

describe("canonicalSiteUrl", () => {
  it("keeps variant query strings used by product schema offer URLs", () => {
    expect(canonicalSiteUrl("/products/juuce-deep-cleanse-shampoo/?variant=123")).toBe(
      "https://hairpinns.com/products/juuce-deep-cleanse-shampoo/?variant=123",
    );
  });
});
