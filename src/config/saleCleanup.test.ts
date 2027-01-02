import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_HEADER_PROMOTION, getHeaderPromotion } from "./promotions";
import { getOnlineEmail } from "@/data/emails";
import { getPublicEmailTitle, shouldShowBoxingDaySaleEmailBody } from "@/lib/saleEmail";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Boxing Day sale cleanup", () => {
  it("removes gated sale code and keeps the standing shipping bar", () => {
    expect(existsSync(resolve(process.cwd(), "src/components/home/BoxingDaySale.tsx"))).toBe(false);
    expect(read("src/pages/Index.tsx")).not.toContain("BoxingDaySale");
    expect(read("src/config/promotions.ts")).not.toContain("SALE_END");
    expect(read("src/config/promotions.ts")).not.toContain("Boxing Day");
    expect(read("index.html")).not.toContain("SALE_END");
    expect(getHeaderPromotion()).toEqual(DEFAULT_HEADER_PROMOTION);
    expect(getHeaderPromotion().message).toBe("Free Australian shipping on orders over $150");
  });

  it("keeps the sent kids email as a past note without sale copy", () => {
    const email = getOnlineEmail("kids-sale-still-on");
    expect(email).not.toBeNull();
    if (!email) return;
    expect(shouldShowBoxingDaySaleEmailBody(email)).toBe(false);
    expect(getPublicEmailTitle(email)).not.toMatch(/Boxing Day|Buy 3|Get 1 Free|sale/i);
  });
});
