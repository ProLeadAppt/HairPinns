import { describe, expect, it } from "vitest";
import { mapAjaxProduct, mapPublicCollection } from "./publicCatalogue";

describe("public catalogue mapping", () => {
  it("maps the public product.js payload into the Storefront product shape", () => {
    const product = mapAjaxProduct({
      id: 11,
      title: "Wide Tooth Comb",
      handle: "purple-wide-tooth-combs",
      description: "<p>Detangles wet hair</p>",
      vendor: "Hair Pinns",
      type: "Tool",
      tags: ["brush"],
      available: true,
      price: 495,
      price_min: 495,
      price_max: 495,
      compare_at_price: null,
      options: [{ name: "Colour", values: ["Purple"] }],
      variants: [{
        id: 45194472980661,
        title: "Purple",
        option1: "Purple",
        price: 495,
        available: true,
        requires_shipping: true,
        sku: "COMB",
      }],
      media: [{ id: 9, src: "//cdn.shopify.com/comb.jpg", alt: "Comb", width: 800, height: 800, media_type: "image" }],
    });

    expect(product?.id).toBe("gid://shopify/Product/11");
    expect(product?.variants.edges[0].node).toMatchObject({
      id: "gid://shopify/ProductVariant/45194472980661",
      availableForSale: true,
      price: { amount: "4.95", currencyCode: "AUD" },
      selectedOptions: [{ name: "Colour", value: "Purple" }],
    });
    expect(product?.images.edges[0].node.url).toBe("https://cdn.shopify.com/comb.jpg");
    expect(product?.description).toBe("Detangles wet hair");
  });

  it("maps a public collection and its decimal product prices", () => {
    const collection = mapPublicCollection({
      id: 22,
      title: "Juuce",
      handle: "juuce-botanicals",
      description: "<p>Botanical care</p>",
      image: { id: 3, src: "https://cdn.shopify.com/juuce.png", alt: "Juuce" },
    }, [{
      id: 44,
      title: "Hydrate",
      handle: "hydrate",
      body_html: "<p>Mask</p>",
      options: ["Size"],
      variants: [{ id: 55, title: "250ml", option1: "250ml", price: "19.95", compare_at_price: "24.00", available: true }],
      images: [{ id: 6, src: "https://cdn.shopify.com/hydrate.jpg" }],
    }]);

    expect(collection?.title).toBe("Juuce");
    expect(collection?.description).toBe("Botanical care");
    expect(collection?.products.edges[0].node.priceRange.minVariantPrice.amount).toBe("19.95");
    expect(collection?.products.edges[0].node.variants.edges[0].node.compareAtPrice?.amount).toBe("24.00");
  });
});
