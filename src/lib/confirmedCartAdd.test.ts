import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  addCartLines: vi.fn(),
  trackAddToCart: vi.fn(),
}));

vi.mock("./cartApi", () => ({
  addCartLines: mocks.addCartLines,
}));
vi.mock("./ecommerceTracking", () => ({
  trackAddToCart: mocks.trackAddToCart,
}));

import { addCartLinesAndTrack } from "./confirmedCartAdd";

const cart = {
  id: "gid://shopify/Cart/200",
  checkoutUrl: "https://shop.example.test/checkouts/200",
  lines: { edges: [] },
  cost: { totalAmount: { amount: "24.95", currencyCode: "AUD" } },
};

const brush = {
  product_id: "gid://shopify/Product/100",
  title: "Mini Travel Hair Brush",
  variant_id: "gid://shopify/ProductVariant/101",
  price: 24.95,
  currency: "AUD",
  quantity: 1,
};

const bow = {
  product_id: "gid://shopify/Product/200",
  title: "Kids Bow",
  variant_id: "gid://shopify/ProductVariant/201",
  price: 12.95,
  currency: "AUD",
  quantity: 2,
};

describe("addCartLinesAndTrack", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.trackAddToCart.mockResolvedValue(undefined);
  });

  it("tracks a collection add once after Shopify confirms the mutation", async () => {
    mocks.addCartLines.mockResolvedValueOnce(cart);

    await expect(
      addCartLinesAndTrack([{ merchandiseId: brush.variant_id, quantity: 1 }], [brush]),
    ).resolves.toEqual(cart);

    expect(mocks.trackAddToCart).toHaveBeenCalledOnce();
    expect(mocks.trackAddToCart).toHaveBeenCalledWith(brush);
  });

  it("tracks each gift pack item once after a successful add", async () => {
    mocks.addCartLines.mockResolvedValueOnce(cart);

    await addCartLinesAndTrack(
      [
        { merchandiseId: brush.variant_id, quantity: 1 },
        { merchandiseId: bow.variant_id, quantity: 2 },
      ],
      [brush, bow],
    );

    expect(mocks.trackAddToCart).toHaveBeenCalledTimes(2);
    expect(mocks.trackAddToCart).toHaveBeenNthCalledWith(1, brush);
    expect(mocks.trackAddToCart).toHaveBeenNthCalledWith(2, bow);
  });

  it("does not emit add_to_cart when the cart mutation fails", async () => {
    mocks.addCartLines.mockRejectedValueOnce(new Error("unavailable"));

    await expect(
      addCartLinesAndTrack([{ merchandiseId: brush.variant_id, quantity: 1 }], [brush]),
    ).rejects.toThrow("unavailable");

    expect(mocks.trackAddToCart).not.toHaveBeenCalled();
  });
});
