import { addCartLines, type CartInputLine, type CartSnapshot } from "./cartApi";
import { trackAddToCart, type EcommerceTrackingItem } from "./ecommerceTracking";

/**
 * Add lines to the Shopify cart, then emit one add_to_cart event per item
 * after the mutation succeeds. Failed adds do not emit tracking events.
 */
export async function addCartLinesAndTrack(
  lines: CartInputLine[],
  items: EcommerceTrackingItem[],
): Promise<CartSnapshot> {
  const cart = await addCartLines(lines);
  for (const item of items) {
    void trackAddToCart(item);
  }
  return cart;
}
