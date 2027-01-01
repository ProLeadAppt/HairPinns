import { describe, expect, it } from "vitest";
import {
  buildLocationFaqSchema,
  competingLocalBlogSlug,
  supportingLocalGuide,
  getLocationHeading,
  getLocationJourneyHeading,
  getLocationMetaDescription,
  getLocationSeoTitle,
  getLocationTravelCopy,
} from "./locationPresentation";
import { locationPages } from "../data/locationPages";

describe("location page presentation policy", () => {
  it("publishes Como route notes in FAQ schema that match the page copy", () => {
    const faqs = locationPages["como-2226"].faqs;
    const schema = buildLocationFaqSchema(faqs);

    expect(schema?.mainEntity).toHaveLength(3);
    expect(schema?.mainEntity.map((item) => item.acceptedAnswer.text)).toEqual(
      faqs.map((faq) => faq.answer),
    );
    expect(locationPages["como-2226"].localIntro).toMatch(/Woronora River/);
    expect(locationPages["jannali-2226"].localIntro).toMatch(/Box Road/);
    expect(locationPages["oyster-bay-2225"].localIntro).toMatch(/Georges River/);
    expect(locationPages["kareela-2232"].localIntro).toMatch(/Bates Drive/);
    expect(locationPages["sylvania-2224"].localIntro).toMatch(/Tom Uglys Bridge/);
    expect(locationPages["padstow-2211"].localIntro).toMatch(/Alfords Point Bridge/);
    expect(locationPages["barden-ridge-2234"].localIntro).toMatch(/New Illawarra Road/);
    expect(locationPages["alfords-point-2234"].localIntro).toMatch(/Alfords Point Bridge/);
  });

  it("builds FAQ schema only for factual Bangor questions", () => {
    const schema = buildLocationFaqSchema(locationPages["bangor-2234"].faqs);

    expect(schema).toMatchObject({
      "@type": "FAQPage",
      mainEntity: expect.arrayContaining([
        expect.objectContaining({ "@type": "Question" }),
      ]),
    });
  });

  it("uses live-direction guidance instead of an unsupported duration", () => {
    expect(getLocationTravelCopy(locationPages["como-2226"])).toEqual({
      heroLabel: "Check live directions from Como",
      visitNote:
        "Check live directions from Como to 60 Goorgool Road before leaving.",
    });
  });

  it("does not describe the Bangor venue as a journey from Bangor to Bangor", () => {
    expect(getLocationJourneyHeading(locationPages["bangor-2234"])).toBe(
      "Visit Hair Pinns in Bangor",
    );
    expect(getLocationHeading(locationPages["bangor-2234"])).toBe("Hairdresser in Bangor");
    expect(getLocationHeading(locationPages["menai-2234"])).toBe("Hairdresser near Menai");
    expect(getLocationSeoTitle(locationPages["bangor-2234"])).toBe(
      "Bangor Hairdresser | One-on-One Salon | Hair Pinns",
    );
  });

  it("hides the same-suburb local guide from area-page related links", () => {
    expect(competingLocalBlogSlug("bangor-2234")).toBe("best-hair-salon-bangor");
    expect(competingLocalBlogSlug("menai-2234")).toBe("best-hair-salon-near-menai");
    expect(competingLocalBlogSlug("engadine-2233")).toBe("best-hair-salon-near-engadine");
  });

  it("links area pages to appointment-planning guides instead of competing salon titles", () => {
    expect(supportingLocalGuide("menai-2234")).toEqual({
      slug: "best-hair-salon-near-menai",
      path: "/blog/best-hair-salon-near-menai",
      label: "Plan a hair appointment from Menai",
    });
    expect(supportingLocalGuide("como-2226")?.label).toBe("Plan a hair appointment from Como");
    expect(supportingLocalGuide("bangor-2234")?.label).toBe("What to check before you book in Bangor");
    expect(supportingLocalGuide("kirrawee-2232")).toBeNull();
  });

  it("keeps every location meta description concise and evidence-safe", () => {
    for (const location of Object.values(locationPages)) {
      const description = getLocationMetaDescription(location);

      expect(description.length, location.slug).toBeLessThanOrEqual(160);
      expect(description).not.toMatch(/\d+\s*[–-]\s*\d+\s*min/i);
    }
  });
});
