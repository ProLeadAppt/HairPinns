import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearCartId,
  getCartItemCount,
  saveCartId,
  saveCartItemCount,
} from "./cartManagement";

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  });
});

describe("cart item count persistence", () => {
  it("returns the stored count when a cart ID is present", () => {
    saveCartId("gid://shopify/Cart/1");
    saveCartItemCount(3);
    expect(getCartItemCount()).toBe(3);
  });

  it("returns zero when no cart ID is stored", () => {
    saveCartItemCount(4);
    expect(getCartItemCount()).toBe(0);
  });

  it("clears the stored count with the cart ID", () => {
    saveCartId("gid://shopify/Cart/1");
    saveCartItemCount(2);
    clearCartId();
    expect(getCartItemCount()).toBe(0);
    expect(store.has("hp_cart_id")).toBe(false);
    expect(store.has("hp_cart_count")).toBe(false);
  });
});
