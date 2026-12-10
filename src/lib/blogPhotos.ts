/** Client result photos we will not publish again until Jena confirms consent. */
const HELD_PHOTO_MARKERS = [
  "qiqi-vega-comparison",
  "straight-up-smoothing-hero",
  "hair.pinns_1773039624",
];

export const isHeldClientPhoto = (src: string | undefined | null): boolean => {
  if (!src) return false;
  return HELD_PHOTO_MARKERS.some((marker) => src.includes(marker));
};
