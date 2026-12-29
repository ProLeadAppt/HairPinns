import { describe, expect, it } from 'vitest';
import {
  RETIRED_PRODUCT_HANDLES,
  excludeRetiredProductHandles,
  isRetiredProductHandle,
} from './retired-products.js';

describe('retired product routing', () => {
  it('treats the live Pure Walnut Scrub product as active', () => {
    expect(isRetiredProductHandle('walnut-scrub-hair-scalp-pre-wash-treatment')).toBe(false);
    expect(isRetiredProductHandle('christmas-packs')).toBe(true);
    expect(RETIRED_PRODUCT_HANDLES.size).toBe(14);
    expect(isRetiredProductHandle('untitled-sep30_09-20-43')).toBe(true);
    expect(isRetiredProductHandle('juuce-christmas-tote-pack-hydrate')).toBe(true);
    expect(isRetiredProductHandle('perfect-pony-duo')).toBe(true);
    expect(isRetiredProductHandle('aromaganic-blondie-hair-strong-anti-yellow-shampoo')).toBe(true);
    expect(isRetiredProductHandle('aromaganic-blondie-hair-strong-anti-yellow-conditioner')).toBe(true);
  });

  it('drops retired product handles from catalogue lists', () => {
    expect(isRetiredProductHandle('juuce-super-soft-hydration-moisture-mask')).toBe(false);
    expect(
      excludeRetiredProductHandles([
        'juuce-deep-cleanse-shampoo',
        'walnut-scrub-hair-scalp-pre-wash-treatment',
        'christmas-packs',
        'juuce-smooth-protect-duo',
      ]),
    ).toEqual([
      'juuce-deep-cleanse-shampoo',
      'walnut-scrub-hair-scalp-pre-wash-treatment',
    ]);
  });
});
