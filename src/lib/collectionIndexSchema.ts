import { canonicalSiteUrl } from "@/config/businessConfig";
import { SHOP_BY_PRODUCT, SHOP_TAXONOMY } from "@/config/commerceNavigation";
import { listItemReference } from "@/lib/schema";

/** Actual destinations in the three user-accessible shop browse tabs. */
export const collectionIndexSchema = () => {
  const distinctDestinations = Array.from(new Map([
    ...SHOP_TAXONOMY.flatMap(group => [
      ...group.destinations, ...(group.secondaryDestinations || []),
    ]),
    ...SHOP_BY_PRODUCT,
  ].map(destination => [canonicalSiteUrl(destination.href), destination])).values());
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Shop Hair Pinns hair care collections and brands",
    numberOfItems: distinctDestinations.length,
    itemListElement: distinctDestinations.map((destination, index) => {
      const url = canonicalSiteUrl(destination.href);
      return {
        "@type": "ListItem",
        position: index + 1,
        name: destination.name,
        url,
        item: listItemReference(url, destination.name),
      };
    }),
  };
};
