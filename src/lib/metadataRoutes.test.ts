import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BUSINESS_NAP } from "@/config/businessConfig";
import { PUBLIC_COLLECTION_HANDLES } from "@/config/commerceNavigation.data.js";
import { locationPages } from "@/data/locationPages";
import { serviceDetailData } from "@/data/serviceDetails";
import { shippingCities } from "@/data/shippingCities";
import { shippingStates } from "@/data/shippingStates";
import { getLocationMetaDescription, getLocationSeoTitle } from "@/lib/locationPresentation";
import { buildMetaDescription, buildMetaTitle } from "@/lib/metadata";
import { getProductSeoOverride } from "@/lib/productSeo";

const root = resolve(process.cwd());
const stringField = (source: string, field: string) => {
  const match = source.match(new RegExp(`${field}:\\s*(?:"([^"\\\\]*(?:\\\\.[^"\\\\]*)*)"|'([^'\\\\]*(?:\\\\.[^'\\\\]*)*)')`));
  return (match?.[1] ?? match?.[2] ?? "").replace(/\\"/g, '"');
};

const routeMetadata = () => {
  const routes: Array<{ route: string; title: string; description: string; suffix?: string }> = [
    ["/", "Bangor Hairdresser | Sutherland Shire Salon | Hair Pinns", "Bangor hairdresser and Sutherland Shire hair salon with Jena. One-on-one colour, blonding, smoothing and cuts. Book online or call 0416 037 663."],
    ["/about", "About Jena & Hair Pinns Bangor | Boutique Hair Salon", "Meet Jena, founder and hairdresser at Hair Pinns in Bangor. Behind the chair since 2009, with honest advice on colour, smoothing, cuts, and professional hair care."],
    ["/services", "Hair Services Bangor | Colour, Smoothing & Cuts | Hair Pinns", "Explore Jena's salon services, from smoothing and colour to cuts and styling. Check the current options and total price in Fresha before confirming your booking."],
    ["/contact", "Contact Hair Pinns | Bangor Hair Salon", "Contact Hair Pinns in Bangor for colour, smoothing, cuts and professional hair care shipped Australia-wide."],
    ["/blog", "Hair Tips & Product Advice | Hair Pinns Blog Australia", "Hair tips and product advice from Jena at Hair Pinns in Bangor, with practical routines for Australian hair."],
    ["/booking", "Book a Hair Appointment | Hair Pinns Bangor", "Book a hair appointment with Jena at Hair Pinns in Bangor."],
    ["/faq", "FAQ | Hair Pinns | Common Questions About Hair Care and Shipping", "Common questions about Hair Pinns colour, smoothing, booking and Australia-wide shipping."],
    ["/glossary", "Hair Care Glossary | Plain-English Hair Terms | Hair Pinns", "Plain-English hair terms from Jena at Hair Pinns, covering colour, smoothing and home care."],
    ["/policies/shipping", "Free Shipping Australia-Wide | Hair Pinns Hair Care", "Free shipping Australia-wide on Hair Pinns orders over $150."],
    ["/policies/returns", "Hair Product Returns Australia | 14-Day Returns | Hair Pinns", "Hair product returns in Australia. Hair Pinns accepts 14-day returns."],
    ["/areas", "Hair Salon Sutherland Shire Areas | Hair Pinns", "Hair salon areas across the Sutherland Shire, with Hair Pinns based in Bangor."],
    ["/collections", "Shop Hair Care by Goal, Brand or Kids Range | Hair Pinns", "Shop Hair Pinns by hair goal, brand, or kids and accessories. Juuce, Pure, QIQI, Wet Brush and more, with Australia-wide shipping."],
  ].map(([route, title, description]) => ({ route, title, description }));

  for (const location of Object.values(locationPages)) {
    routes.push({
      route: `/areas/${location.slug}`,
      title: getLocationSeoTitle(location),
      description: getLocationMetaDescription(location),
    });
  }

  for (const city of Object.values(shippingCities)) {
    routes.push({
      route: `/shipping-to/${city.slug}`,
      title: `Hair Care Delivery to ${city.name}, ${city.stateCode} | Hair Pinns`,
      description: `Hair Pinns ships salon-quality hair care products to ${city.name}. Standard ${city.standardDeliveryDays} business days, express ${city.expressDeliveryDays}. Free shipping over $150 AUD. ${city.cityHook}`,
    });
  }

  for (const state of Object.values(shippingStates)) {
    routes.push({
      route: `/shipping-to/${state.slug}`,
      title: `Hair Care Delivery to ${state.name} (${state.abbreviation}) | Hair Pinns`,
      description: `Hair Pinns ships salon-quality hair care products to ${state.name}. Standard ${state.standardDeliveryDays} business days, express ${state.expressDeliveryDays}. Free shipping over $150 AUD. ${state.climateHook}`,
    });
  }

  for (const category of serviceDetailData) {
    for (const service of category.services) {
      routes.push({
        route: `/services/${category.slug}/${service.slug}`,
        title: `${service.title} | Hair Pinns Bangor NSW`,
        description: service.metaDescription,
      });
    }
  }

  for (const file of readdirSync(join(root, "src/data/blog-posts")).filter((name) => name.endsWith(".tsx"))) {
    const source = readFileSync(join(root, "src/data/blog-posts", file), "utf8");
    const slug = stringField(source, "slug") || file;
    const title = stringField(source, "title");
    const seoTitle = stringField(source, "seoTitle");
    const excerpt = stringField(source, "excerpt");
    const literalDescription = stringField(source, "metaDescription");
    const metaDescription = source.includes('metaDescription: "A practical guide to Hair Pinns at " + BUSINESS_NAP.address.street')
      ? `A practical guide to Hair Pinns at ${BUSINESS_NAP.address.street}, Bangor, covering colour, smoothing, cuts, salon hours and how to book online with Jena.`
      : literalDescription;
    routes.push({
      route: `/blog/${slug}`,
      title: seoTitle || `${title} | Hair Pinns Blog`,
      description: metaDescription || excerpt,
      suffix: metaDescription ? undefined : "Practical hair advice from Jena at Hair Pinns.",
    });
  }

  for (const handle of ["brushworx-mystique-round-brush", "island-vibes-self-tanning-foam", "qiqi-masque", "toner-masks", "qiqi-shampoo", "hydrate-bundle", "qiqi-conditioner"]) {
    const seo = getProductSeoOverride(handle);
    if (!seo) continue;
    routes.push({ route: `/products/${handle}`, title: seo.title, description: seo.description });
  }

  for (const handle of PUBLIC_COLLECTION_HANDLES) {
    const label = handle.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
    routes.push({
      route: `/collections/${handle}`,
      title: `${label} | Hair Care Australia | Hair Pinns`,
      description: `Browse ${label} at Hair Pinns.`,
      suffix: "Salon-selected hair care shipped Australia-wide, with free shipping on orders over $150.",
    });
  }

  return routes;
};

const cutBrand = (value: string) =>
  (/\s+\|\s+Hair$/i.test(value) || /\s+Hair\s+Pin{0,2}s?$/i.test(value)) && !/\bHair Pinns$/i.test(value);

describe("route metadata contracts", () => {
  it("mentions a suburb once in location titles", () => {
    const page = readFileSync(resolve(process.cwd(), "src/pages/LocationPage.tsx"), "utf8");
    const presentation = readFileSync(resolve(process.cwd(), "src/lib/locationPresentation.ts"), "utf8");

    expect(page).toContain("title={getLocationSeoTitle(locationData)}");
    expect(page).toContain("{getLocationHeading(locationData)}");
    expect(presentation).not.toContain(
      "Hairdresser ${location.name} | Hair Salon near ${location.name}",
    );
    expect(presentation).toContain(
      "Hairdresser & Hair Salon near ${location.name} | Hair Pinns",
    );
    expect(presentation).toContain('location.slug === "bangor-2234"');
    expect(presentation).toContain('"Hairdresser in Bangor"');
  });

  it("never ends a route title or description with an ellipsis or a cut brand", () => {
    const routes = routeMetadata();
    expect(routes.length).toBeGreaterThan(100);

    for (const route of routes) {
      const title = buildMetaTitle([route.title]);
      const description = buildMetaDescription(route.description, route.suffix ? { suffix: route.suffix } : undefined);

      expect(title, route.route).not.toMatch(/…/);
      expect(description, route.route).not.toMatch(/…/);
      expect(title.length, `${route.route} title`).toBeLessThanOrEqual(60);
      expect(description.length, `${route.route} description`).toBeLessThanOrEqual(155);
      expect(cutBrand(title), `${route.route} title brand`).toBe(false);
      expect(cutBrand(description), `${route.route} description brand`).toBe(false);
    }
  });
});
