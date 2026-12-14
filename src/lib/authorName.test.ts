import { describe, expect, it } from "vitest";
import { canonicalAuthorName } from "./authorName";

describe("canonical author name", () => {
  it("corrects the Jenna spelling to Jena Pinn", () => {
    expect(canonicalAuthorName("Jenna Pinn")).toBe("Jena Pinn");
    expect(canonicalAuthorName(" jenna pinn ")).toBe("Jena Pinn");
  });

  it("keeps Jena Pinn and does not rename a different byline", () => {
    expect(canonicalAuthorName("Jena Pinn")).toBe("Jena Pinn");
    expect(canonicalAuthorName("Hair Pinns")).toBe("Hair Pinns");
  });

  it("uses Jena Pinn when Shopify sends no author", () => {
    expect(canonicalAuthorName("")).toBe("Jena Pinn");
    expect(canonicalAuthorName(null)).toBe("Jena Pinn");
  });
});
