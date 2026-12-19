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
]);

export const isRetiredProductHandle = (handle: string): boolean =>
  RETIRED_PRODUCT_HANDLES.has(handle);

export const excludeRetiredProductEdges = <T extends { node?: { handle?: string } }>(
  edges: T[],
): T[] => edges.filter((edge) => !edge.node?.handle || !isRetiredProductHandle(edge.node.handle));
