import { BOOK_URL } from "@/config/bookingConfig";
import { BUSINESS_NAP } from "@/config/businessConfig";
import { serviceDetailData } from "@/data/serviceDetails";

export interface FactRow {
  label: string;
  value: string;
}

export interface QuickFacts {
  title: string;
  rows: FactRow[];
  bookHref: string;
  messageHref: string;
}

const findService = (categorySlug: string, serviceSlug: string) => {
  const category = serviceDetailData.find((item) => item.slug === categorySlug);
  return category?.services.find((service) => service.slug === serviceSlug);
};

export function serviceFacts(servicePath: string): QuickFacts | undefined {
  const match = servicePath.match(/services\/([^/]+)\/([^/?#]+)/);
  if (!match) return undefined;
  const service = findService(match[1], match[2]);
  if (!service) return undefined;
  const rows: FactRow[] = [
    { label: "Price", value: service.price },
  ];
  if (service.duration) rows.push({ label: "Time", value: service.duration });
  if (service.whoItsFor[0]) rows.push({ label: "Good for", value: service.whoItsFor[0] });
  rows.push({ label: "Next step", value: service.tagline });
  return {
    title: service.title,
    rows,
    bookHref: BOOK_URL,
    messageHref: BUSINESS_NAP.phone.sms,
  };
}

/** Prices and timing copied from the three live Straight Up service pages. */
export function straightUpFacts(): QuickFacts {
  const teens = findService("smoothing", "straight-up-smoothing-teens");
  const mid = findService("smoothing", "mid-length-straight-up-smoothing");
  const long = findService("smoothing", "long-thick-straight-up-smoothing");
  const price = [teens, mid, long]
    .filter((service): service is NonNullable<typeof service> => Boolean(service))
    .map((service) => service.price.replace(/\s+/g, ""))
    .join(" / ");
  return {
    title: "Straight Up Smoothing",
    rows: [
      { label: "Price", value: `${price} (teens, mid-length, long or thick)` },
      { label: "Time", value: mid?.duration || "2h 20min" },
      { label: "Good for", value: "A chat about frizz and styling time" },
      { label: "Not for", value: "Hair Jena assesses as unsuitable. QIQI ProCtrl is not for under 16s." },
      { label: "Next step", value: "Jena checks your hair first" },
    ],
    bookHref: BOOK_URL,
    messageHref: BUSINESS_NAP.phone.sms,
  };
}

export function factsForServicePath(servicePath: string | undefined): QuickFacts | undefined {
  if (!servicePath) return undefined;
  if (servicePath.includes("straight-up")) return straightUpFacts();
  return serviceFacts(servicePath);
}

export interface ServiceSearchHit {
  title: string;
  href: string;
  price: string;
  duration?: string;
}

export function searchServices(query: string): ServiceSearchHit[] {
  const phrase = query.toLowerCase().replace(/\s+/g, " ").trim();
  if (!phrase) return [];
  const terms = phrase.split(" ").filter(Boolean);
  const straightUp = phrase.includes("straight") || phrase === "smoothing" || phrase.includes("keratin") || phrase.includes("qiqi");
  const hits: ServiceSearchHit[] = [];
  const seen = new Set<string>();

  for (const category of serviceDetailData) {
    for (const service of category.services) {
      const href = `/services/${category.slug}/${service.slug}`;
      if (seen.has(href)) continue;
      const hay = `${service.title} ${service.tagline} ${category.title} ${service.slug}`.toLowerCase();
      const namedStraightUp = service.slug.includes("straight-up");
      const termMatch = terms.every((term) => hay.includes(term));
      if ((namedStraightUp && straightUp) || termMatch) {
        seen.add(href);
        hits.push({ title: service.title, href, price: service.price, duration: service.duration });
      }
    }
  }

  return hits.slice(0, 4);
}
