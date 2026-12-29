import { describe, expect, it } from "vitest";
import { serviceDetailData } from "@/data/serviceDetails";
import { serviceCategories } from "./Services";

const directoryPrices = new Map(
  serviceCategories.flatMap((category) =>
    category.services.map((service) => [service.title, service.price] as const),
  ),
);

describe("January 2027 salon service menu", () => {
  it.each([
    ["Mid-Length Straight Up Smoothing Treatment", "A$ 339"],
    ["Long/Thick Straight Up Smoothing Treatment", "A$ 362"],
    ["Straight Up Smoothing for Teens", "A$ 289"],
    ["Quarter head foils", "A$ 145"],
    ["Half head foils", "A$ 170"],
    ["Full head foils", "A$ 195"],
    ["Regrowth colour + up to 20 foils, short hair", "A$ 155"],
    ["Regrowth colour + up to 20 foils, mid-length or long hair", "A$ 185"],
    ["Full Head of Foils Package", "from A$ 285"],
    ["1/2 Head of Foils, Cut & Blow-dry", "from A$ 260"],
    ["1/4 Head Foils, Cut & Blow-dry", "from A$ 235"],
    ["Long Hair Colour Package", "from A$ 200"],
    ["Mid-Length Colour Package", "from A$ 190"],
    ["Short Hair Colour Package", "from A$ 185"],
    ["Full colour, short hair", "A$ 100"],
    ["Full colour, mid-length hair", "A$ 110"],
    ["Full colour, long hair", "A$ 120"],
    ["Regrowth tint", "A$ 95"],
    ["Men's colour", "A$ 65"],
    ["Toner", "from A$ 45"],
    ["Long hair package, full head foils", "A$ 300"],
    ["Mid-length package, full head foils", "A$ 290"],
    ["Short hair package, full head foils", "A$ 285"],
    ["Long Cut/Blow-dry", "A$ 105"],
    ["Mid-Length Cut/Blowdry", "A$ 95"],
    ["Short Hair Cut & Blowdry", "A$ 90"],
    ["Kids Cut & Blow-dry Bundle", "A$ 70"],
    ["Kids Blow-dry", "A$ 45"],
    ["Clipper or men's style", "A$ 45"],
    ["Women's or long non-binary cut", "A$ 62"],
    ["Fringe Trim", "A$ 22.50"],
    ["Boys haircut, 0 to 10 years", "A$ 35"],
    ["Girls haircut, 11 to 17 years", "A$ 45"],
    ["Hair Wash & dry off", "A$ 21.50"],
    ["3-4 Braids (cornrows)", "A$ 49"],
    ["Little Princess crown braid", "A$ 35"],
    ["Two braids with coloured extensions", "A$ 49"],
    ["Primary Formal Hairstyle", "A$ 69"],
    ["High School Formal Hairstyle", "A$ 79"],
    ["Add curls to other service", "A$ 25"],
    ["GHD Curls Short/Mid-Length", "A$ 50"],
    ["GHD Curls LONG", "A$ 60"],
    ["Upstyle SHORT", "A$ 90"],
    ["Upstyle mid-length", "A$ 99"],
    ["Upstyle LONG", "A$ 110"],
    ["Wedding Hairstyles", "from A$ 120"],
    ["Superior Conditioning Treatment", "A$ 34"],
    ["Step 2- Rinse, dry/straighten", "A$ 419"],
    ["Short Hair", "A$ 50"],
    ["Mid-length Hair", "A$ 55"],
    ["Long Hair", "A$ 60"],
  ])("shows %s at %s", (title, price) => {
    expect(directoryPrices.get(title)).toBe(price);
  });

  it("keeps detailed page prices in step with directory prices", () => {
    for (const category of serviceDetailData) {
      for (const service of category.services) {
        const directoryPrice = directoryPrices.get(service.title);
        expect(directoryPrice, `Missing directory entry for ${service.title}`).toBeDefined();
        expect(service.price, service.title).toBe(directoryPrice);
      }
    }
  });

  it("keeps services that are still on the site but not on the January list", () => {
    for (const title of [
      "Coloured Hair Braids",
      "Hot Towel Express Treatment Add On",
      "Scalp Detox",
      "Primary Formal Hairstyle",
      "High School Formal Hairstyle",
      "Superior Conditioning Treatment",
      "Step 1- Cleanse, Treat & Heat",
      "Step 2- Rinse, dry/straighten",
    ]) {
      expect(directoryPrices.has(title), title).toBe(true);
    }
  });
});

describe("approved service menu clarifications", () => {
  const foilTitles = ["Full Head of Foils Package", "1/2 Head of Foils, Cut & Blow-dry", "1/4 Head Foils, Cut & Blow-dry"];
  const note = "Toner is not included. Pricing may vary with hair length.";
  it.each(foilTitles)("states toner and length conditions for %s in directory and details", (title) => {
    const directory = serviceCategories.flatMap(category => category.services).find(service => service.title === title);
    const detail = serviceDetailData.flatMap(category => category.services).find(service => service.title === title);
    expect(directory?.description).toContain(note);
    expect(detail?.description).toContain(note);
    expect(detail?.whatsIncluded).not.toContain("Toner application if needed");
  });
  it("uses the approved express treatment name without changing its price", () => {
    expect(directoryPrices.get("Hot Towel Express Treatment Add On")).toBe("A$ 15");
    expect(directoryPrices.has("Hot Towel Treatment Add On")).toBe(false);
  });
  it("shows five minutes for the iron-straight add-on at the January price", () => {
    const service = serviceCategories.flatMap(category => category.services).find(service => service.title === "Iron Straight Add On");
    expect(service?.duration).toBe("5min");
    expect(service?.price).toBe("A$ 20");
  });
});
