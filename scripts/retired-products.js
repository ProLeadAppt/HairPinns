export const RETIRED_PRODUCT_HANDLES = new Set([
  'christmas-packs',
  'pure-christmas-packs-2025',
  'pure-finest-volumizing-powder',
  'glow-go-tote',
  'goodbye-frizz-quad',
  'mother-s-day-pamper-pack',
  'juuce-duo-gift-packs',
  'colour-pop-lucky-dip-hair-accessory-bags',
  'juuce-smooth-protect-duo',
  'juuce-christmas-tote-pack-hydrate',
  'untitled-sep30_09-20-43',
  'perfect-pony-duo',
  'aromaganic-blondie-hair-strong-anti-yellow-shampoo',
  'aromaganic-blondie-hair-strong-anti-yellow-conditioner',
]);

export const isRetiredProductHandle = (handle) => RETIRED_PRODUCT_HANDLES.has(handle);

export const excludeRetiredProductHandles = (handles) =>
  handles.filter((handle) => !isRetiredProductHandle(handle));
