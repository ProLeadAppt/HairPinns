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

/** Jena, December 2026: Straight Up grows out, suits all hair types, and these are the prices and time. */
export const straightUpWear =
  "Straight Up with QIQI simply grows out. Most clients have it redone every 6 to 9 months, and some go longer.";
export const straightUpHair =
  "It is fine on all hair types. On curly hair it can tame the frizz and keep the curl.";
export const straightUpPrice =
  "Teens from A$289, mid length A$339, long A$362. The visit is about 2 hours.";

export function straightUpFacts(): QuickFacts {
  return {
    title: "Straight Up Smoothing",
    rows: [
      { label: "Price", value: "Teens from A$289, mid length A$339, long A$362" },
      { label: "Time", value: "About 2 hours" },
      { label: "How it wears", value: "It simply grows out. Most clients redo it every 6 to 9 months. Some go longer." },
      { label: "Hair", value: "Fine on all hair types. On curly hair it can tame frizz and keep the curl." },
      { label: "Age", value: "QIQI ProCtrl is not for under 16s. Contact Jena first for teens." },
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
