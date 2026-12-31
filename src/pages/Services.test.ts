import { describe, expect, it } from "vitest";
import { serviceDetailData } from "@/data/serviceDetails";
import { serviceCategories } from "./Services";

const directoryPrices = new Map(
  serviceCategories.flatMap((category) =>
    category.services.map((service) => [service.title, service.price] as const),
  ),
);

describe("Salon service menu", () => {
  it.each([
    ["Infrared Sauna", "from A$ 25"],
    ["Express Sauna", "A$ 25"],
    ["1 hour session", "A$ 35"],
    ["Mid-Length Straight Up Smoothing Treatment", "A$ 339"],
    ["Long/Thick Straight Up Smoothing Treatment", "A$ 362"],
    ["Straight Up Smoothing for Teens", "A$ 289"],
    ["Quarter head foils", "A$ 145"],
    ["Half head foils", "A$ 170"],
    ["Full head foils", "A$ 195"],
    ["Regrowth colour + up to 20 foils, short hair", "A$ 155"],
    ["Regrowth colour + up to 20 foils, mid-length or long hair", "A$ 185"],
    ["Regrowth + Foils & cut/Blowdry for short/mid-length hair", "from A$ 245"],
    ["Regrowth + Foils & cut/blowdry for Long Hair", "A$ 290"],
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
    ["Long hair package, regrowth tint", "A$ 200"],
    ["Long hair package, full colour", "A$ 225"],
    ["Long hair package, quarter foils", "A$ 250"],
    ["Long hair package, half head foils", "A$ 275"],
    ["Long hair package, full head foils", "A$ 300"],
    ["Long hair package, regrowth + up to 20 foils", "A$ 290"],
    ["Mid-length package, regrowth tint", "A$ 190"],
    ["Mid-length package, full colour", "A$ 205"],
    ["Mid-length package, quarter foils", "A$ 240"],
    ["Mid-length package, half head foils", "A$ 265"],
    ["Mid-length package, full head foils", "A$ 290"],
    ["Mid-length package, regrowth + up to 20 foils", "A$ 280"],
    ["Short hair package, regrowth tint", "A$ 185"],
    ["Short hair package, full colour", "A$ 190"],
    ["Short hair package, quarter foils", "A$ 235"],
    ["Short hair package, half head foils", "A$ 260"],
    ["Short hair package, full head foils", "A$ 285"],
    ["Short hair package, regrowth + up to 20 foils", "A$ 245"],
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
    ["Coloured Hair Braids", "from A$ 35"],
    ["Little Princess Crown Braid", "A$ 35"],
    ["2 x Hair Braids with Coloured Extensions", "A$ 49"],
    ["Primary Formal Hairstyle", "A$ 75"],
    ["High School Formal Hairstyle", "A$ 90"],
    ["Add curls to other service", "A$ 25"],
    ["GHD Curls Short/Mid-Length", "A$ 50"],
    ["GHD Curls LONG", "A$ 60"],
    ["Upstyle SHORT", "A$ 90"],
    ["Upstyle mid-length", "A$ 99"],
    ["Upstyle LONG", "A$ 110"],
    ["Wedding Hairstyles", "from A$ 120"],
    ["Superior Conditioning Treatment", "A$ 40"],
    ["Malibu C Scalp Detox", "A$ 80"],
    ["Rinse-out Colour", "Free"],
    ["Iron Straight Add On", "A$ 20"],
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

  it("books the 11 standalone colour and foil services on Fresha", () => {
    const foilUrl = "https://www.fresha.com/a/hair-pinns-bangor-studio-bangor-60-goorgool-road-eb7ff3lb/booking?offerItemId=s:3101079";
    const colourUrl = "https://www.fresha.com/a/hair-pinns-bangor-studio-bangor-60-goorgool-road-eb7ff3lb/booking?offerItemId=s:3599794";
    const foilTitles = ["Quarter head foils", "Half head foils", "Full head foils"];
    const colourTitles = [
      "Regrowth colour + up to 20 foils, short hair",
      "Regrowth colour + up to 20 foils, mid-length or long hair",
      "Full colour, short hair",
      "Full colour, mid-length hair",
      "Full colour, long hair",
      "Regrowth tint",
      "Men's colour",
      "Toner",
    ];
    for (const title of foilTitles) {
      const service = serviceCategories.flatMap(category => category.services).find(item => item.title === title);
      expect(service?.bookUrl, title).toBe(foilUrl);
      expect(service?.description ?? "", title).not.toContain("bookable online");
    }
    for (const title of colourTitles) {
      const service = serviceCategories.flatMap(category => category.services).find(item => item.title === title);
      expect(service?.bookUrl, title).toBe(colourUrl);
      expect(service?.description ?? "", title).not.toContain("bookable online");
    }
  });

  it("lists the free Rinse-out Colour add-on", () => {
    const service = serviceCategories.flatMap(category => category.services).find(item => item.title === "Rinse-out Colour");
    expect(service?.price).toBe("Free");
    expect(service?.duration).toBe("10min");
  });

  it("keeps services that are still on the site but not on the Fresha menu", () => {
    for (const title of [
      "Quarter head foils",
      "Half head foils",
      "Full head foils",
      "Regrowth colour + up to 20 foils, short hair",
      "Regrowth colour + up to 20 foils, mid-length or long hair",
      "Full colour, short hair",
      "Regrowth tint",
      "Men's colour",
      "Toner",
      "Long hair package, regrowth tint",
      "Primary Formal Hairstyle",
      "High School Formal Hairstyle",
      "Superior Conditioning Treatment",
      "Step 1- Cleanse, Treat & Heat",
      "Step 2- Rinse, dry/straighten",
    ]) {
      expect(directoryPrices.has(title), title).toBe(true);
    }
  });

  it("does not keep the old coloured braid starting price", () => {
    expect(directoryPrices.get("Coloured Hair Braids")).not.toBe("from A$ 33");
    expect([...directoryPrices.values()]).not.toContain("from A$ 33");
  });
});

describe("approved service menu clarifications", () => {
  const foilTitles = ["Full Head of Foils Package", "1/2 Head of Foils, Cut & Blow-dry", "1/4 Head Foils, Cut & Blow-dry"];
  const note = "Toner is not included. Pricing may vary with hair length.";
  const lengthNote = "Prices vary with hair length. Jena will confirm your final price.";
  it.each(foilTitles)("states toner and length conditions for %s in directory and details", (title) => {
    const directory = serviceCategories.flatMap(category => category.services).find(service => service.title === title);
    const detail = serviceDetailData.flatMap(category => category.services).find(service => service.title === title);
    expect(directory?.description).toContain(note);
    expect(detail?.description).toContain(note);
    expect(directory?.description).toContain(lengthNote);
    expect(detail?.description).toContain(lengthNote);
    expect(detail?.whatsIncluded).not.toContain("Toner application if needed");
  });
  it("does not list the Hot Towel Express add-on on the service menu", () => {
    expect(directoryPrices.has("Hot Towel Express Treatment Add On")).toBe(false);
    expect(directoryPrices.has("Hot Towel Treatment Add On")).toBe(false);
  });
  it("shows five minutes for the iron-straight add-on at the Fresha price", () => {
    const service = serviceCategories.flatMap(category => category.services).find(service => service.title === "Iron Straight Add On");
    expect(service?.duration).toBe("5min");
    expect(service?.price).toBe("A$ 20");
  });
  it("shows Fresha Straight Up durations", () => {
    const service = serviceCategories.flatMap(category => category.services).find(service => service.title === "Mid-Length Straight Up Smoothing Treatment");
    expect(service?.duration).toBe("2h 20min");
  });
});
