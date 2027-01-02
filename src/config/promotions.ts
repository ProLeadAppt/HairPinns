import { BACK_TO_SCHOOL_HEADER, isBackToSchoolVisible } from "./backToSchool";

export type PromotionGift = {
  title: string;
  handle: string;
  verifiedUnits: number;
  retailPrice: number;
};

export type Promotion = {
  id: string;
  name: string;
  enabled: boolean;
  startsAt: string;
  endsAt: string;
  timeZone: "Australia/Sydney";
  landingPath: string;
  message: string;
  headline: string;
  body: string;
  ctaLabel: string;
  orderCap: number;
  maximumDiscountedGiftsPerOrder: number;
  orderCapEnforcedBy: "shopify-discount-usage-limit";
  giftCapEnforcedBy: "shopify-discount-uses-per-order-limit";
  qualifyingQuantity: number;
  customerMustAddGift: boolean;
  stackingAllowed: boolean;
  shippingThresholdAfterDiscounts: number;
  discountCode: string;
  eligibleProductTag: string;
  giftProductTag: string;
  gifts: PromotionGift[];
  exclusions: string[];
};

export type HeaderPromotion = {
  id: string;
  message: string;
  href: string;
};

export type SitewidePromotion = {
  id: string;
  enabled: boolean;
  startsAt: string;
  endsAt: string | null;
  timeZone: "Australia/Sydney";
  landingPath: string;
  message: string;
  headline: string;
  body: string;
  supportingText: string;
  ctaLabel: string;
  discountCode: string;
  stackingAllowed: boolean;
};

export const DEFAULT_HEADER_PROMOTION: HeaderPromotion = {
  id: "free_shipping_150",
  message: "Free Australian shipping on orders over $150",
  href: "/collections",
};

/** Shared Boxing Day cutoff. Sale copy is visible only while now is before this instant. */
export const SALE_END = "2027-01-04T23:59:00+11:00";

export const BOXING_DAY_HEADER_PROMOTION: HeaderPromotion = {
  id: "boxing_day_buy_three_get_one_2026",
  message: "Boxing Day: Buy 3, Get 1 Free · Automatic at checkout · Free shipping over $150",
  href: "/collections",
};

export const BOXING_DAY_PROMOTION = {
  id: BOXING_DAY_HEADER_PROMOTION.id,
  enabled: true,
  startsAt: "2026-12-26T00:00:00+11:00",
  endsAt: SALE_END,
  timeZone: "Australia/Sydney" as const,
};

export function isBoxingDaySaleActive(now = new Date()) {
  return getActiveBoxingDayPromotion(now) !== null;
}

export const SITEWIDE_B2G1_PROMOTION: SitewidePromotion = {
  id: "sitewide_buy_two_get_one_2026_08",
  enabled: false,
  startsAt: "2026-08-19T00:00:00+10:00",
  endsAt: null,
  timeZone: "Australia/Sydney",
  landingPath: "/collections",
  message: "Site-wide sale · Buy 2, get 1 free · Add 3 + use code SALE",
  headline: "Pick any three. The cheapest is free.",
  body:
    "The sale is live across the entire Hair Pinns website. Add any three products to your bag, enter code SALE at checkout, and Shopify makes the cheapest product free.",
  supportingText:
    "Shop shampoo, conditioner, treatments, styling, tools and more. The offer cannot be combined with another discount and is subject to stock availability.",
  ctaLabel: "Shop the site-wide sale",
  discountCode: "SALE",
  stackingAllowed: false,
};

export const FREE_EXTRA_PROMOTION: Promotion = {
  id: "buy_two_free_extra_2026_08",
  name: "Buy two full-size products and choose a free extra",
  enabled: true,
  startsAt: "2026-08-05T09:00:00+10:00",
  endsAt: "2026-08-12T09:00:00+10:00",
  timeZone: "Australia/Sydney",
  landingPath: "/offers/free-extra",
  message: "Buy 2 full-size hair products. Pick a free Hair Pinns extra.",
  headline: "Restock two favourites. Your extra is on us.",
  body:
    "Choose any two eligible full-size hair products, then add one travel bottle, soft head towel or wide-tooth comb to your bag. Shopify takes the gift price off automatically at checkout.",
  ctaLabel: "Build my restock",
  orderCap: 200,
  maximumDiscountedGiftsPerOrder: 1,
  orderCapEnforcedBy: "shopify-discount-usage-limit",
  giftCapEnforcedBy: "shopify-discount-uses-per-order-limit",
  qualifyingQuantity: 2,
  customerMustAddGift: true,
  stackingAllowed: false,
  shippingThresholdAfterDiscounts: 150,
  discountCode: "HP-FREE-EXTRA-2026-08",
  eligibleProductTag: "promo-free-extra-eligible",
  giftProductTag: "promo-free-extra-gift",
  gifts: [
    {
      title: "Silicon travel bottles (90mL)",
      handle: "silicon-travel-bottle-duo",
      verifiedUnits: 392,
      retailPrice: 4.95,
    },
    {
      title: "Bamboo and charcoal head towel",
      handle: "soft-towel",
      verifiedUnits: 185,
      retailPrice: 9.95,
    },
    {
      title: "Purple wide-tooth comb",
      handle: "purple-wide-tooth-combs",
      verifiedUnits: 50,
      retailPrice: 4.95,
    },
  ],
  exclusions: [
    "QIQI products",
    "sale items",
    "bundles",
    "gift cards",
    "services",
    "free-extra products",
  ],
};

export function getActivePromotion(now = new Date()): Promotion | null {
  if (!FREE_EXTRA_PROMOTION.enabled) return null;
  const timestamp = now.getTime();
  const startsAt = new Date(FREE_EXTRA_PROMOTION.startsAt).getTime();
  const endsAt = new Date(FREE_EXTRA_PROMOTION.endsAt).getTime();
  return timestamp >= startsAt && timestamp < endsAt ? FREE_EXTRA_PROMOTION : null;
}

export function getActiveSitewidePromotion(now = new Date()): SitewidePromotion | null {
  if (!SITEWIDE_B2G1_PROMOTION.enabled) return null;
  const timestamp = now.getTime();
  const startsAt = new Date(SITEWIDE_B2G1_PROMOTION.startsAt).getTime();
  const endsAt = SITEWIDE_B2G1_PROMOTION.endsAt
    ? new Date(SITEWIDE_B2G1_PROMOTION.endsAt).getTime()
    : Number.POSITIVE_INFINITY;
  return timestamp >= startsAt && timestamp < endsAt ? SITEWIDE_B2G1_PROMOTION : null;
}

export function getActiveBoxingDayPromotion(now = new Date()) {
  if (!BOXING_DAY_PROMOTION.enabled) return null;
  const timestamp = now.getTime();
  const startsAt = new Date(BOXING_DAY_PROMOTION.startsAt).getTime();
  const endsAt = new Date(BOXING_DAY_PROMOTION.endsAt).getTime();
  return timestamp >= startsAt && timestamp < endsAt ? BOXING_DAY_PROMOTION : null;
}

function isBackToSchoolHeaderVisible(now: Date, preview = false) {
  if (preview) return true;
  // Keep unit tests independent of Netlify CONTEXT=deploy-preview.
  const buildContext =
    import.meta.env.MODE === "test" ? "" : String(import.meta.env.VITE_NETLIFY_CONTEXT || "");
  if (typeof window === "undefined") {
    return isBackToSchoolVisible({ now, buildContext });
  }
  return isBackToSchoolVisible({
    now,
    search: window.location.search,
    hostname: window.location.hostname,
    buildContext,
  });
}

export function getHeaderPromotion(
  now = new Date(),
  options: { backToSchoolPreview?: boolean } = {},
): HeaderPromotion {
  const boxingDay = getActiveBoxingDayPromotion(now);
  if (boxingDay) return BOXING_DAY_HEADER_PROMOTION;
  if (isBackToSchoolHeaderVisible(now, options.backToSchoolPreview)) {
    return BACK_TO_SCHOOL_HEADER;
  }
  const activeSitewidePromotion = getActiveSitewidePromotion(now);
  if (activeSitewidePromotion) {
    return {
      id: activeSitewidePromotion.id,
      message: activeSitewidePromotion.message,
      href: activeSitewidePromotion.landingPath,
    };
  }
  const activePromotion = getActivePromotion(now);
  if (!activePromotion) return DEFAULT_HEADER_PROMOTION;
  return {
    id: activePromotion.id,
    message: activePromotion.message,
    href: activePromotion.landingPath,
  };
}

export type PromotionCartLine = {
  quantity: number;
  productTags: string[];
  productHandle?: string;
};

export function getPromotionCartState(lines: PromotionCartLine[]) {
  const approvedGiftHandles = new Set(FREE_EXTRA_PROMOTION.gifts.map((gift) => gift.handle));
  const qualifyingUnits = lines.reduce(
    (sum, line) => {
      const isGift = line.productTags.includes(FREE_EXTRA_PROMOTION.giftProductTag) ||
        (Boolean(line.productHandle) && approvedGiftHandles.has(line.productHandle as string));
      return sum + (line.productTags.includes(FREE_EXTRA_PROMOTION.eligibleProductTag) && !isGift ? line.quantity : 0);
    },
    0,
  );
  const giftUnits = lines.reduce(
    (sum, line) => sum + (
      line.productTags.includes(FREE_EXTRA_PROMOTION.giftProductTag) &&
      Boolean(line.productHandle) &&
      approvedGiftHandles.has(line.productHandle as string)
        ? line.quantity
        : 0
    ),
    0,
  );
  const unapprovedGiftUnits = lines.reduce(
    (sum, line) => sum + (
      line.productTags.includes(FREE_EXTRA_PROMOTION.giftProductTag) &&
      (!line.productHandle || !approvedGiftHandles.has(line.productHandle))
        ? line.quantity
        : 0
    ),
    0,
  );
  const hasExactlyOneApprovedGift = giftUnits === FREE_EXTRA_PROMOTION.maximumDiscountedGiftsPerOrder && unapprovedGiftUnits === 0;
  const freeGiftUnits = hasExactlyOneApprovedGift ? giftUnits : 0;
  const fullPriceGiftUnits = giftUnits + unapprovedGiftUnits - freeGiftUnits;

  return {
    qualifyingUnits,
    giftUnits,
    unapprovedGiftUnits,
    freeGiftUnits,
    fullPriceGiftUnits,
    shouldApplyCode:
      qualifyingUnits >= FREE_EXTRA_PROMOTION.qualifyingQuantity &&
      hasExactlyOneApprovedGift,
  };
}

export function getCheckoutDiscountCodes({
  existingCodes,
  promotionEligible,
  now = new Date(),
}: {
  existingCodes: string[];
  promotionEligible: boolean;
  now?: Date;
}) {
  const promotionCode = FREE_EXTRA_PROMOTION.discountCode;
  const otherCodes = Array.from(
    new Set(existingCodes.filter(Boolean).filter((code) => code !== promotionCode)),
  );

  if (!getActivePromotion(now) || !promotionEligible || otherCodes.length > 0) {
    return otherCodes;
  }

  return [promotionCode];
}
