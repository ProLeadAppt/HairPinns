import { describe, expect, it } from "vitest";
import { getPublishableProofById } from "./proofRegistry";

describe("publishable proof lookup", () => {
  it("returns the current published Fresha venue proof", () => {
    expect(
      getPublishableProofById("fresha-venue-rating", "2026-12-12")?.id,
    ).toBe("fresha-venue-rating");
  });

  it("returns the current published Google venue proof", () => {
    expect(
      getPublishableProofById("google-venue-rating", "2026-12-26")?.id,
    ).toBe("google-venue-rating");
  });

  it("does not return withheld or expired proof records", () => {
    expect(
      getPublishableProofById("fresha-venue-rating", "2027-01-26"),
    ).toBeUndefined();
    expect(
      getPublishableProofById("google-venue-rating", "2027-01-26"),
    ).toBeUndefined();
  });
});
