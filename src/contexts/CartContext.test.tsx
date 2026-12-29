import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/cartManagement", () => ({
  clearCartId: vi.fn(),
  getCartId: () => "gid://shopify/Cart/saved",
  getCartItemCount: () => 3,
  normalizeCartId: (cartId: string | null) => cartId,
}));
vi.mock("@/lib/cartApi", () => ({
  getCartSnapshot: vi.fn(),
  isStaleCartError: () => false,
  prepareCartCheckout: vi.fn(),
  removeCartLines: vi.fn(),
  updateCartLines: vi.fn(),
}));
vi.mock("@/components/MiniCartDrawer", () => ({
  default: () => null,
}));

import { CartProvider, useCart } from "./CartContext";

function BadgeProbe() {
  const { itemCount } = useCart();
  return <span data-badge-count={itemCount}>{itemCount}</span>;
}

describe("cart badge hydration", () => {
  it("uses the stored item count as the initial badge value", () => {
    const html = renderToStaticMarkup(
      <CartProvider>
        <BadgeProbe />
      </CartProvider>,
    );
    expect(html).toContain('data-badge-count="3"');
    expect(html).toContain(">3<");
  });
});
