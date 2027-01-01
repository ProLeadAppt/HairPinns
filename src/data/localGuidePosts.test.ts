import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const posts: Record<string, { seoTitle: string; metaDescription: string; areaPath: string }> = {
  "best-hair-salon-bangor.tsx": {
    seoTitle: "Before You Book in Bangor | Hair Pinns",
    metaDescription: "A practical guide to Hair Pinns at 60 Goorgool Road, Bangor, covering colour, smoothing, cuts, salon hours and how to book online with Jena.",
    areaPath: "/areas/bangor-2234",
  },
  "best-hair-salon-near-cronulla.tsx": {
    seoTitle: "Planning Your Hair Appointment from Cronulla | Hair Pinns",
    metaDescription: "Planning a salon visit from Cronulla? See why some locals leave the beach strip for Jena's one-on-one colour, smoothing and cuts in Bangor.",
    areaPath: "/areas/cronulla-2230",
  },
  "best-hair-salon-near-menai.tsx": {
    seoTitle: "Planning Your Hair Appointment from Menai | Hair Pinns",
    metaDescription: "Planning a salon visit from Menai? Learn how Jena approaches colour consultations, foils and smoothing at Hair Pinns in Bangor, plus booking tips.",
    areaPath: "/areas/menai-2234",
  },
  "best-hair-salon-near-engadine.tsx": {
    seoTitle: "Planning Your Hair Appointment from Engadine | Hair Pinns",
    metaDescription: "Planning a salon visit from Engadine? Discover one-on-one colour, smoothing and cuts with Jena at Hair Pinns in Bangor with easy street parking.",
    areaPath: "/areas/engadine-2233",
  },
  "best-hair-salon-near-miranda.tsx": {
    seoTitle: "Planning Your Hair Appointment from Miranda | Hair Pinns",
    metaDescription: "Tired of busy shopping-centre salons near Miranda? See why locals visit Hair Pinns in Bangor for calm one-on-one colour, smoothing and cuts with Jena.",
    areaPath: "/areas/miranda-2228",
  },
  "best-hair-salon-near-illawong.tsx": {
    seoTitle: "Planning Your Hair Appointment from Illawong | Hair Pinns",
    metaDescription: "Planning a salon visit from Illawong? See how Jena plans one-on-one colour, smoothing and cuts at Hair Pinns in nearby Bangor.",
    areaPath: "/areas/illawong-2234",
  },
  "best-hair-salon-near-sutherland.tsx": {
    seoTitle: "Planning Your Hair Appointment from Sutherland | Hair Pinns",
    metaDescription: "Planning a salon visit from Sutherland? See why locals head up to Bangor for Jena's one-on-one colour, smoothing and cuts at Hair Pinns.",
    areaPath: "/areas/sutherland-2232",
  },
  "best-hair-salon-near-como.tsx": {
    seoTitle: "Planning Your Hair Appointment from Como | Hair Pinns",
    metaDescription: "Planning a salon visit from Como? See how Jena plans one-on-one colour, smoothing and cuts at Hair Pinns in Bangor, plus booking tips.",
    areaPath: "/areas/como-2226",
  },
  "sutherland-shire-hair-salon-guide.tsx": {
    seoTitle: "Sutherland Shire Hair Salon Guide | Hair Pinns",
    metaDescription: "How to choose a Sutherland Shire hair salon that listens. Jena's practical guide to colour, blonding, smoothing, cuts and booking in Bangor.",
    areaPath: "/areas/bangor-2234",
  },
};

describe("Sutherland Shire local guides", () => {
  it("uses exact titles and descriptions, with a live area link and no banned claims", () => {
    for (const [file, expected] of Object.entries(posts)) {
      const source = readFileSync(new URL(`./blog-posts/${file}`, import.meta.url), "utf8");
      expect(source, file).toContain(`seoTitle: "${expected.seoTitle}"`);
      if (file === "best-hair-salon-bangor.tsx") {
        expect(source, file).toContain(
          'metaDescription: "A practical guide to Hair Pinns at " + BUSINESS_NAP.address.street + ", Bangor, covering colour, smoothing, cuts, salon hours and how to book online with Jena."',
        );
      } else {
        expect(source, file).toContain(`metaDescription: "${expected.metaDescription}"`);
      }
      expect(expected.seoTitle.length, file).toBeLessThanOrEqual(60);
      expect(expected.metaDescription.length, file).toBeLessThanOrEqual(155);
      expect(source, file).toContain(expected.areaPath);
      expect(source, file).not.toMatch(/[\u2013\u2014]/);
      expect(source, file).not.toMatch(/trusted team|Sarah M\.|8\s*[-\u2013]\s*12 weeks|stylists|\bteam\b/i);
    }
  });
});
