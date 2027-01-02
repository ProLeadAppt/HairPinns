import { describe, expect, it } from "vitest";
import { displayTitleWithoutLongDashes, titleHasLongDash } from "./displayTitle";

describe("displayTitleWithoutLongDashes", () => {
  it("turns a spaced en dash into a comma", () => {
    expect(displayTitleWithoutLongDashes("Hair Bows \u2013 Choose Your Fave Size & Style")).toBe(
      "Hair Bows, Choose Your Fave Size & Style",
    );
  });

  it("turns a spaced em dash into a comma", () => {
    expect(displayTitleWithoutLongDashes("Hair Bows \u2014 Choose Your Fave Size & Style")).toBe(
      "Hair Bows, Choose Your Fave Size & Style",
    );
  });

  it("replaces a bare en or em dash with a comma", () => {
    expect(displayTitleWithoutLongDashes("Hair Bows\u2013Choose")).toBe("Hair Bows, Choose");
    expect(displayTitleWithoutLongDashes("Hair Bows\u2014Choose")).toBe("Hair Bows, Choose");
  });

  it("leaves titles without long dashes unchanged", () => {
    expect(displayTitleWithoutLongDashes("Purple Wide Tooth Combs")).toBe("Purple Wide Tooth Combs");
    expect(titleHasLongDash("Purple Wide Tooth Combs")).toBe(false);
    expect(titleHasLongDash("Hair Bows \u2013 Choose")).toBe(true);
  });
});
