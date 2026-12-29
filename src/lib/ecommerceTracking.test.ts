import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  trackProductView: vi.fn(),
  trackAddToCart: vi.fn(),
  trackBeginCheckout: vi.fn((_cart?: unknown, options?: { eventCallback?: () => void }) => {
    options?.eventCallback?.();
  }),
}));

vi.mock("./pixelTracking", () => ({
  pixelTracking: {
    trackProductView: mocks.trackProductView,
    trackAddToCart: mocks.trackAddToCart,
    trackBeginCheckout: mocks.trackBeginCheckout,
  },
}));

import {
  trackAddToCart,
  trackBeginCheckout,
  trackProductView,
} from "./ecommerceTracking";

const item = {
  product_id: "gid://shopify/Product/100",
  variant_id: "gid://shopify/ProductVariant/101",
  title: "Mini Travel Hair Brush",
  price: 24.95,
  currency: "AUD",
  quantity: 2,
};

describe("ecommerceTracking", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends view_item to browser pixels", async () => {
    await trackProductView(item);

    expect(mocks.trackProductView).toHaveBeenCalledOnce();
    expect(mocks.trackProductView).toHaveBeenCalledWith({
      id: item.variant_id,
      title: item.title,
      price: item.price,
      currency: item.currency,
    });
  });

  it("sends add_to_cart to browser pixels", async () => {
    await expect(trackAddToCart(item)).resolves.toBeUndefined();

    expect(mocks.trackAddToCart).toHaveBeenCalledOnce();
    expect(mocks.trackAddToCart).toHaveBeenCalledWith({
      id: item.variant_id,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      currency: item.currency,
    });
  });

  it("sends begin_checkout with complete GA4 line items", async () => {
    await trackBeginCheckout({
      cart_total: 49.9,
      item_count: 2,
      currency: "AUD",
      items: [item],
    });

    expect(mocks.trackBeginCheckout).toHaveBeenCalledOnce();
    expect(mocks.trackBeginCheckout.mock.calls[0]?.[0]).toEqual({
      total: 49.9,
      currency: "AUD",
      items: [
        {
          id: item.variant_id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
        },
      ],
    });
  });

  it("resolves begin_checkout immediately when gtag or dataLayer is unavailable", async () => {
    vi.stubGlobal("window", { gtag: undefined, dataLayer: undefined });
    await expect(trackBeginCheckout({
      cart_total: 49.9,
      item_count: 2,
      currency: "AUD",
      items: [item],
    })).resolves.toBeUndefined();
    vi.unstubAllGlobals();
  });

  it("resolves begin_checkout within 500 ms when the send callback never fires", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", {
      gtag: vi.fn(),
      dataLayer: [],
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
    });
    mocks.trackBeginCheckout.mockImplementation(() => undefined);

    let settled = false;
    const pending = trackBeginCheckout({
      cart_total: 49.9,
      item_count: 2,
      currency: "AUD",
      items: [item],
    }).then(() => {
      settled = true;
    });

    await vi.advanceTimersByTimeAsync(499);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await pending;
    expect(settled).toBe(true);

    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
});
