import { describe, expect, it } from "vitest";
import { BUSINESS_NAP } from "@/config/businessConfig";
import { generateFAQPageSchema } from "@/lib/schema";
import { homeFaqs } from "./homeFaqs";

describe("homepage FAQ facts", () => {
  it("keeps verified salon and shopping answers without prices or the retired phone", () => {
    const serialized = JSON.stringify(homeFaqs);

    expect(homeFaqs.length).toBeGreaterThanOrEqual(4);
    expect(serialized).toContain(BUSINESS_NAP.phone.display);
    expect(serialized).toContain(BUSINESS_NAP.address.full);
    expect(serialized).toContain("Fresha");
    expect(serialized).toContain("Australia-wide");
    expect(serialized).not.toMatch(/\$\d/);
    expect(serialized).not.toMatch(/[\u2013\u2014]/);
  });

  it("builds FAQPage schema from the same visible questions and answers", () => {
    const schema = generateFAQPageSchema(homeFaqs);

    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(homeFaqs.length);
    expect(schema.mainEntity.map((item) => item.name)).toEqual(homeFaqs.map((faq) => faq.question));
    expect(schema.mainEntity.map((item) => item.acceptedAnswer.text)).toEqual(homeFaqs.map((faq) => faq.answer));
  });
});
