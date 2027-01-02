import { describe, expect, it } from "vitest";
import {
  BACK_TO_SCHOOL_HEADER,
  BACK_TO_SCHOOL_PICKS,
  BACK_TO_SCHOOL_START,
  isBackToSchoolVisible,
} from "./backToSchool";
import { BOXING_DAY_HEADER_PROMOTION, DEFAULT_HEADER_PROMOTION, getHeaderPromotion } from "./promotions";

describe("back to school preview gate", () => {
  it("stays hidden on production before 5 January unless a preview flag is present", () => {
    const before = new Date("2027-01-04T23:59:00+11:00");
    expect(BACK_TO_SCHOOL_START).toBe("2027-01-05T00:00:00+11:00");
    expect(isBackToSchoolVisible({ now: before, hostname: "hairpinns.com" })).toBe(false);
    expect(
      isBackToSchoolVisible({
        now: before,
        hostname: "hairpinns.com",
        search: "?preview=back-to-school",
      }),
    ).toBe(true);
    expect(
      isBackToSchoolVisible({
        now: before,
        hostname: "deploy-preview-12--hairpinns.netlify.app",
      }),
    ).toBe(true);
    expect(
      isBackToSchoolVisible({
        now: before,
        hostname: "127.0.0.1",
        buildContext: "deploy-preview",
      }),
    ).toBe(true);
    expect(
      isBackToSchoolVisible({
        now: before,
        hostname: "127.0.0.1",
        buildContext: "production",
      }),
    ).toBe(false);
  });

  it("goes live on production from 5 January", () => {
    expect(
      isBackToSchoolVisible({
        now: new Date("2027-01-05T00:00:00+11:00"),
        hostname: "hairpinns.com",
      }),
    ).toBe(true);
  });

  it("keeps Boxing Day first, then shipping, then the back to school bar", () => {
    expect(getHeaderPromotion(new Date("2027-01-04T12:00:00+11:00"))).toEqual(BOXING_DAY_HEADER_PROMOTION);
    expect(getHeaderPromotion(new Date("2027-01-04T23:59:00+11:00"))).toEqual(DEFAULT_HEADER_PROMOTION);
    expect(
      getHeaderPromotion(new Date("2027-01-04T23:59:00+11:00"), { backToSchoolPreview: true }),
    ).toEqual(BACK_TO_SCHOOL_HEADER);
    expect(getHeaderPromotion(new Date("2027-01-05T00:00:00+11:00"))).toEqual(BACK_TO_SCHOOL_HEADER);
  });

  it("lists only real product handles for the three school groups", () => {
    expect(BACK_TO_SCHOOL_PICKS.map((pick) => pick.handle)).toEqual([
      "hair-bows-choose-your-fave-size-style",
      "purple-wide-tooth-combs",
      "plastic-lined-shower-cap",
      "hair-tie-surprise-stacks",
      "mini-mermaid-pony",
      "mini-unicorn-ponytail",
      "poppet-locks-little-plaited-piggy-tails",
      "poppet-locks-unicorn-straight-ponytail",
      "wet-brush-original-detangler",
      "wet-brush-mini-detangler",
      "wet-brush-speed-dry",
      "wet-brush-pro-paddle-detangler",
    ]);
  });
});
