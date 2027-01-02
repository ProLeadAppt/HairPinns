import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import BoxingDaySale from "@/components/home/BoxingDaySale";
import {
  BOXING_DAY_HEADER_PROMOTION,
  DEFAULT_HEADER_PROMOTION,
  SALE_END,
  getHeaderPromotion,
  isBoxingDaySaleActive,
} from "@/config/promotions";
import { getOnlineEmail } from "@/data/emails";
import {
  getPublicEmailTitle,
  shouldShowBoxingDaySaleEmailBody,
} from "@/lib/saleEmail";

vi.mock("@/hooks/useViewportImageGate", () => ({
  default: () => ({ targetRef: { current: null }, imagesEnabled: false }),
}));

const SALE_COPY = [
  "Boxing Day: Buy 3, Get 1 Free · Automatic at checkout · Free shipping over $150",
  "Boxing Day Sale",
  "Buy 3, Get 1 Free.",
  "Shop the Boxing Day sale",
  "Boxing Day: Buy 3, Get 1 Free · Automatic at checkout",
];

const renderSaleShelf = () =>
  renderToStaticMarkup(
    <MemoryRouter>
      <BoxingDaySale />
    </MemoryRouter>,
  );

afterEach(() => {
  vi.useRealTimers();
});

describe("Boxing Day sale cutoff", () => {
  it("keeps SALE_END as the single shared cutoff instant", () => {
    expect(SALE_END).toBe("2027-01-04T23:59:00+11:00");
    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
    expect(html).toContain(`Date.parse("${SALE_END}")`);
  });

  it("shows sale copy before SALE_END and hides it after the cutoff", () => {
    vi.useFakeTimers();

    vi.setSystemTime(new Date("2027-01-04T23:58:59+11:00"));
    expect(isBoxingDaySaleActive()).toBe(true);
    expect(getHeaderPromotion()).toEqual(BOXING_DAY_HEADER_PROMOTION);
    const beforeHtml = renderSaleShelf();
    for (const copy of SALE_COPY.slice(1, 4)) {
      expect(beforeHtml).toContain(copy);
    }
    expect(beforeHtml).toContain("Mix any 4 eligible hair care favourites");

    vi.setSystemTime(new Date(SALE_END));
    expect(isBoxingDaySaleActive()).toBe(false);
    expect(getHeaderPromotion()).toEqual(DEFAULT_HEADER_PROMOTION);
    expect(getHeaderPromotion().message).toBe("Free Australian shipping on orders over $150");
    const afterHtml = renderSaleShelf();
    for (const copy of SALE_COPY) {
      expect(afterHtml).not.toContain(copy);
    }
    expect(afterHtml).not.toContain("Boxing Day");
    expect(afterHtml).not.toContain("Buy 3, Get 1 Free");
  });

  it("hides the Boxing Day email sale copy after SALE_END", () => {
    const email = getOnlineEmail("kids-sale-still-on");
    expect(email).not.toBeNull();
    if (!email) return;

    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-04T23:58:59+11:00"));
    expect(shouldShowBoxingDaySaleEmailBody(email)).toBe(true);
    expect(getPublicEmailTitle(email)).toContain("Buy 3, Get 1 Free");

    vi.setSystemTime(new Date(SALE_END));
    expect(shouldShowBoxingDaySaleEmailBody(email)).toBe(false);
    expect(getPublicEmailTitle(email)).not.toMatch(/Boxing Day|Buy 3|Get 1 Free|sale/i);
  });
});
