import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { homeFeaturedGuides } from "@/data/homeFeaturedGuides";
import { comprehensiveFAQs } from "@/data/faqs";
import { serviceDetailData } from "@/data/serviceDetails";
import {
  buildSchemaGraph,
  generateAuthorSchema,
  generateBlogItemListSchema,
  generateBreadcrumbSchema,
  generateCollectionPageSchema,
  generateEnhancedLocalBusinessSchema,
  generateEnhancedServiceSchema,
  generateFAQPageSchema,
  generateOrganizationSchema,
  generatePlaceSchema,
  generateServiceItemListSchema,
  generateStoreSchema,
  generateWebPageSchema,
  generateWebSiteSchema,
} from "./schema";

const ADDRESS_TYPES = new Set(["City", "AdministrativeArea", "State", "Country", "Place"]);
const PAYMENT_TYPES = new Set(["HairSalon", "Store", "OnlineStore"]);

const issuesIn = (schema: unknown, path = "$"): string[] => {
  if (Array.isArray(schema)) return schema.flatMap((item, index) => issuesIn(item, `${path}[${index}]`));
  if (!schema || typeof schema !== "object") return [];

  const node = schema as Record<string, unknown>;
  const type = typeof node["@type"] === "string" ? node["@type"] : "";
  const issues: string[] = [];

  if (ADDRESS_TYPES.has(type) && ("addressRegion" in node || "addressCountry" in node)) {
    issues.push(`${path} ${type} carries addressRegion or addressCountry`);
  }
  if (("paymentAccepted" in node || "currenciesAccepted" in node) && !PAYMENT_TYPES.has(type)) {
    issues.push(`${path} ${type || "untyped"} carries payment fields`);
  }
  if (type === "Distance" && ("value" in node || "unitCode" in node)) {
    issues.push(`${path} Distance uses value or unitCode`);
  }
  if (type === "GeoCircle" && typeof node.geoRadius !== "string") {
    issues.push(`${path} geoRadius is not text`);
  }
  if (type === "Service" && "duration" in node) {
    issues.push(`${path} Service carries duration`);
  }
  if (type === "BreadcrumbList" && "isPartOf" in node) {
    issues.push(`${path} BreadcrumbList carries isPartOf`);
  }
  if (type === "ListItem" && typeof node.item === "string" && !/^https?:\/\//.test(node.item)) {
    issues.push(`${path} ListItem.item is not an absolute URL`);
  }

  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("@")) {
      if (key === "@graph") issues.push(...issuesIn(value, `${path}.@graph`));
      continue;
    }
    if (value && typeof value === "object") issues.push(...issuesIn(value, `${path}.${key}`));
  }
  return issues;
};

const homepage = () => buildSchemaGraph([
  generateWebSiteSchema(),
  generateOrganizationSchema(),
  generateEnhancedLocalBusinessSchema("https://hairpinns.com"),
  generateStoreSchema(),
  generatePlaceSchema(),
  generateWebPageSchema({
    name: "Hair Pinns - Hair Care by Jena",
    description: "Hair care picked by Jena.",
    url: "https://hairpinns.com",
  }),
  generateAuthorSchema(),
  generateBlogItemListSchema(homeFeaturedGuides.map((post) => ({ name: post.title, url: `/blog/${post.slug}` }))),
]);

const services = () => buildSchemaGraph([
  generateOrganizationSchema(),
  generateEnhancedLocalBusinessSchema("https://hairpinns.com/services"),
  generateFAQPageSchema(comprehensiveFAQs.map((faq) => ({ question: faq.question, answer: faq.answer }))),
  generateBreadcrumbSchema([
    { name: "Home", url: "https://hairpinns.com" },
    { name: "Services", url: "https://hairpinns.com/services" },
  ]),
  generateServiceItemListSchema(serviceDetailData.flatMap((category) => category.services.map((service) => ({
    name: service.title,
    url: `/services/${category.slug}/${service.slug}`,
    description: service.tagline || service.metaDescription,
    price: service.price.replace(/[^\d.]/g, "") || undefined,
  })))),
]);

describe("schema.org readable fields", () => {
  it("exposes the genuine local logo at a stable crawlable image URL", () => {
    const logo = readFileSync(new URL("../../public/logo.png", import.meta.url));
    expect(logo.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(logo.readUInt32BE(16)).toBeGreaterThanOrEqual(112);
    expect(logo.readUInt32BE(20)).toBeGreaterThanOrEqual(112);
    expect(generateOrganizationSchema().logo).toBe("https://hairpinns.com/logo.png");
    expect(generateStoreSchema().image).toBe("https://hairpinns.com/logo.png");
    expect(generateEnhancedLocalBusinessSchema().image).toBe("https://hairpinns.com/logo.png");
  });
  it("keeps collection pages, the store and listing dates on readable types", () => {
    const collection = generateCollectionPageSchema({
      name: "QIQI",
      description: "QIQI hair care.",
      url: "https://hairpinns.com/collections/qiqi/",
      items: [{ name: "Qiqi Shampoo", description: "Shampoo", url: "https://hairpinns.com/products/qiqi-shampoo/" }],
    });
    const listing = generateWebPageSchema({
      name: "Hair Care Glossary",
      description: "Plain-English hair terms.",
      url: "https://hairpinns.com/glossary/",
      pageType: "CollectionPage",
      datePublished: "2026-05-18",
      dateModified: "2026-12-03",
    });
    const breadcrumb = generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "About", url: "https://hairpinns.com/about" },
    ]);

    expect(collection).not.toHaveProperty("areaServed");
    expect(issuesIn(collection)).toEqual([]);
    expect(listing["@type"]).toBe("CollectionPage");
    expect(listing.dateModified).toBe("2026-12-03");
    expect(generateStoreSchema().address).toMatchObject({
      "@type": "PostalAddress",
      addressLocality: "Bangor",
      addressCountry: "AU",
    });
    expect(breadcrumb.itemListElement[1].item).toBe("https://hairpinns.com/about");
    expect(issuesIn(breadcrumb)).toEqual([]);
  });

  it("clears the homepage and services graphs of unreadable fields", () => {
    expect(issuesIn(homepage())).toEqual([]);
    expect(issuesIn(services())).toEqual([]);
  });

  it("clears every service detail graph of unreadable city, distance, and payment fields", () => {
    for (const category of serviceDetailData) {
      for (const service of category.services) {
        const url = `https://hairpinns.com/services/${category.slug}/${service.slug}`;
        const numericPrice = service.price.replace(/[^\d.]/g, "") || undefined;
        const schema = generateEnhancedServiceSchema({
          name: service.title,
          description: service.description,
          url,
          ...(numericPrice ? { price: numericPrice, priceCurrency: "AUD" } : {}),
          ...(service.duration ? { duration: service.duration } : {}),
        });
        expect(issuesIn(schema), url).toEqual([]);
      }
    }
  });
});
