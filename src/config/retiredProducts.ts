export const RETIRED_PRODUCT_HANDLES = new Set<string>([
  "christmas-packs",
  "pure-christmas-packs-2025",
  "pure-finest-volumizing-powder",
  "glow-go-tote",
  "goodbye-frizz-quad",
  "mother-s-day-pamper-pack",
  "juuce-duo-gift-packs",
  "colour-pop-lucky-dip-hair-accessory-bags",
  "juuce-smooth-protect-duo",
  "juuce-christmas-tote-pack-hydrate",
  "untitled-sep30_09-20-43",
  "perfect-pony-duo",
  "aromaganic-blondie-hair-strong-anti-yellow-shampoo",
  "aromaganic-blondie-hair-strong-anti-yellow-conditioner",
]);

export const isRetiredProductHandle = (handle: string): boolean =>
  RETIRED_PRODUCT_HANDLES.has(handle);

const CHRISTMAS_PACK_HANDLES = new Set([
  "christmas-packs",
  "pure-christmas-packs-2025",
  "juuce-christmas-packs",
]);

export const retiredProductRedirect = (handle: string): string | null => {
  if (CHRISTMAS_PACK_HANDLES.has(handle)) return "/collections/haircare-bundles-gift-sets/";
  if (handle === "untitled-sep30_09-20-43") return "/collections/hair-tools-brushes/";
  if (handle === "perfect-pony-duo") return "/collections/the-perfect-pony-hair/";
  if (
    handle === "aromaganic-blondie-hair-strong-anti-yellow-shampoo" ||
    handle === "aromaganic-blondie-hair-strong-anti-yellow-conditioner"
  ) {
    return "/collections/aromaganic/";
  }
  if (isRetiredProductHandle(handle)) return "/collections/";
  return null;
};

export const excludeRetiredProductEdges = <T extends { node?: { handle?: string } }>(
  edges: T[],
): T[] => edges.filter((edge) => !edge.node?.handle || !isRetiredProductHandle(edge.node.handle));
