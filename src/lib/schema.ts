import { australiaWideStandardTransit, FREE_SHIPPING_THRESHOLD, SHIPPING_HANDLING_TIME, STANDARD_SHIPPING_TRANSIT_TIME } from "@/config/shippingConfig";

/** Published copy says "business days" for handling and standard transit. */
const SHIPPING_BUSINESS_DAYS = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
};

function shippingDeliveryTime(transit: { minValue: number; maxValue: number }) {
  return {
    '@type': 'ShippingDeliveryTime',
    handlingTime: {
      '@type': 'QuantitativeValue',
      minValue: SHIPPING_HANDLING_TIME.minValue,
      maxValue: SHIPPING_HANDLING_TIME.maxValue,
      unitCode: 'DAY',
    },
    transitTime: {
      '@type': 'QuantitativeValue',
      minValue: transit.minValue,
      maxValue: transit.maxValue,
      unitCode: 'DAY',
    },
    businessDays: SHIPPING_BUSINESS_DAYS,
  };
}

/** Standard service only. State rows keep their published windows. The first
 * row is the Australia-wide destination Search Console reads, using the
 * lowest and highest of those same windows. Rates stay unchanged.
 */
function standardShippingDetails(price: string) {
  const shippingRate = {
    '@type': 'MonetaryAmount',
    value: Number(price) >= FREE_SHIPPING_THRESHOLD ? '0' : '9.95',
    currency: 'AUD',
  };
  const australiaWide = {
    '@type': 'OfferShippingDetails',
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: 'AU',
    },
    shippingRate,
    deliveryTime: shippingDeliveryTime(australiaWideStandardTransit()),
  };
  const regional = Object.entries(STANDARD_SHIPPING_TRANSIT_TIME).map(([region, transitTime]) => ({
    '@type': 'OfferShippingDetails',
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: 'AU',
      addressRegion: region,
    },
    shippingRate,
    deliveryTime: shippingDeliveryTime(transitTime),
  }));
  return [australiaWide, ...regional];
}

// Schema.org JSON-LD utilities for SEO

interface BreadcrumbItem {
  name: string;
  url: string;
}

interface FAQItem {
  question: string;
  answer: string;
}

interface ServiceData {
  name: string;
  description: string;
  url: string;
}

interface ProductData {
  name: string;
  description: string;
  image: string;
  price: string;
  currency: string;
  brand?: string;
  sku?: string;
  /** Public product page. A SKU is not a URL. */
  url?: string;
  availability?: string;
  rating?: {
    ratingValue: number;
    reviewCount: number;
  };
}

interface BlogPostData {
  title: string;
  description: string;
  author: string;
  datePublished: string;
  dateModified?: string;
  image: string;
  url: string;
  wordCount?: number;
  articleSection?: string;
  about?: string;
}

interface HowToData {
  name: string;
  description: string;
  step: Array<{
    name: string;
    text: string;
    image?: string;
  }>;
  totalTime?: string;
  tool?: Array<{ name: string }>;
  supply?: Array<{ name: string }>;
}

import { canonicalSiteUrl } from '@/config/businessConfig';
import {
  ENTITY_REGISTRY,
  getOpeningHoursSpecification as getRegistryOpeningHoursSpecification,
} from '@/config/entityRegistry';
import { getPublishableProofById } from '@/config/proofRegistry';

const BASE_URL = ENTITY_REGISTRY.site.url;
const LOGO_URL = `${BASE_URL.replace(/\/$/, '')}/logo.png`;
const SALON_ADDRESS = {
  streetAddress: ENTITY_REGISTRY.contact.address.street,
  addressLocality: ENTITY_REGISTRY.contact.address.locality,
  addressRegion: ENTITY_REGISTRY.contact.address.region,
  postalCode: ENTITY_REGISTRY.contact.address.postcode,
  addressCountry: ENTITY_REGISTRY.contact.address.country,
};
const SALON_GEO = {
  latitude: ENTITY_REGISTRY.place.geo.latitude,
  longitude: ENTITY_REGISTRY.place.geo.longitude,
};
const SALON_PHONE = ENTITY_REGISTRY.contact.phone.raw;

/** Nested HairSalon nodes must keep the canonical @id and the published NAP.
 * A typed HairSalon with only a name is treated as a LocalBusiness, and
 * Google rich results then require address. /about does not emit the full
 * HairSalon node, so worksFor cannot rely on an @id reference alone.
 */
const schemaHairSalonNode = () => ({
  '@type': 'HairSalon' as const,
  '@id': ENTITY_REGISTRY.ids.hairSalon,
  name: ENTITY_REGISTRY.business.name,
  url: BASE_URL,
  telephone: SALON_PHONE,
  address: {
    '@type': 'PostalAddress' as const,
    ...SALON_ADDRESS,
  },
});

const AREA_SERVED = ENTITY_REGISTRY.serviceAreas;

const australiaCountry = () => ({
  '@type': 'Country' as const,
  name: 'Australia',
});

const newSouthWales = () => ({
  '@type': 'State' as const,
  name: 'New South Wales',
  containedInPlace: australiaCountry(),
});

/** City or suburb inside NSW. Region and country sit on Place, not on City. */
export const schemaLocality = (name: string) => ({
  '@type': 'City' as const,
  name,
  containedInPlace: newSouthWales(),
});

export const schemaAdministrativeArea = (name: string) => ({
  '@type': 'AdministrativeArea' as const,
  name,
  containedInPlace: newSouthWales(),
});

const PAYMENT_FIELDS = {
  currenciesAccepted: ENTITY_REGISTRY.commerce.currency,
  paymentAccepted: ENTITY_REGISTRY.commerce.paymentAccepted.join(', '),
};

export const listItemReference = (url: string, name?: string) => ({
  '@type': 'WebPage' as const,
  '@id': url,
  url,
  ...(name ? { name } : {}),
});

const BUSINESS_SAME_AS = [
  ENTITY_REGISTRY.profiles.google.profileUrl,
  ENTITY_REGISTRY.profiles.fresha.venueUrl,
  ENTITY_REGISTRY.profiles.instagram,
  ENTITY_REGISTRY.profiles.facebook,
];

export type SchemaNode = Record<string, unknown>;

/**
 * Emit one JSON-LD document per page. Individual generators remain small and
 * reusable, while SEOHead publishes them as a single connected schema graph.
 */
export const buildSchemaGraph = (schemas: SchemaNode | SchemaNode[]) => {
  const input = Array.isArray(schemas) ? schemas : [schemas];
  const graph = input.flatMap((schema) => {
    const nestedGraph = schema['@graph'];
    const nodes = Array.isArray(nestedGraph) ? nestedGraph : [schema];
    return nodes.map((node) => {
      const { '@context': _context, '@graph': _graph, ...rest } = node as SchemaNode;
      return rest;
    });
  });

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
};

const schemaAuthor = (name: string) => ({
  '@type': 'Person',
  ...(name === ENTITY_REGISTRY.person.name && { '@id': ENTITY_REGISTRY.ids.jena }),
  name,
});

const schemaPublisher = () => ({
  '@type': 'Organization',
  '@id': ENTITY_REGISTRY.ids.organization,
  name: ENTITY_REGISTRY.business.name,
  logo: {
    '@type': 'ImageObject',
    url: LOGO_URL,
  },
});

/**
 * Site identity for search engines and answer engines.
 *
 * Google retired the sitelinks search box in November 2024. Keeping a
 * SearchAction here causes crawlers to request the literal URL-template
 * placeholder, which Search Console then reports as a soft 404.
 */
export const generateWebSiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': ENTITY_REGISTRY.ids.webSite,
  name: ENTITY_REGISTRY.business.name,
  url: BASE_URL,
});

export const generateOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ENTITY_REGISTRY.ids.organization,
  name: ENTITY_REGISTRY.business.name,
  url: BASE_URL,
  logo: LOGO_URL,
  // Australia-only commerce. The Organization ships nationally inside AU.
  // Payment fields belong on the HairSalon and Store, which are the
  // LocalBusiness types that can carry them. Offer eligibleRegion keeps the
  // same AU market signal on products.
  areaServed: {
    '@type': 'Country',
    name: 'Australia',
  },
  sameAs: BUSINESS_SAME_AS,
  brand: [
    { '@type': 'Brand', name: 'Juuce' },
    { '@type': 'Brand', name: 'Pure' },
    { '@type': 'Brand', name: 'QIQI' },
    { '@type': 'Brand', name: 'Wet Brush' },
    { '@type': 'Brand', name: 'Poppet Locks' },
    { '@type': 'Brand', name: 'Aromaganic' },
    { '@type': 'Brand', name: 'Brushworx' },
    { '@type': 'Brand', name: 'Silver Bullet' },
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: SALON_PHONE,
    contactType: 'Customer Service',
    areaServed: 'AU',
    availableLanguage: 'English',
  },
});

export const generateLocalBusinessSchema = (pageUrl = BASE_URL) => ({
  '@context': 'https://schema.org',
  '@type': 'HairSalon',
  '@id': ENTITY_REGISTRY.ids.hairSalon,
  name: ENTITY_REGISTRY.business.name,
  image: LOGO_URL,
  description:
    'One-on-one hair salon in Bangor for colour, blonding, smoothing and cuts. Run by Jena since 2009, serving the Sutherland Shire. Hair care shipped Australia-wide.',
  parentOrganization: {
    '@id': ENTITY_REGISTRY.ids.organization,
  },
  address: {
    '@type': 'PostalAddress',
    ...SALON_ADDRESS,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: SALON_GEO.latitude,
    longitude: SALON_GEO.longitude,
  },
  url: BASE_URL,
  mainEntityOfPage: pageUrl,
  telephone: SALON_PHONE,
  priceRange: '$$',
  foundingDate: '2009',
  founder: {
    '@type': 'Person',
    '@id': ENTITY_REGISTRY.ids.jena,
    name: ENTITY_REGISTRY.person.name,
  },
  foundingLocation: schemaLocality('Bangor'),
  areaServed: AREA_SERVED.map((locality) => schemaLocality(locality)),
  ...PAYMENT_FIELDS,
  openingHoursSpecification: getOpeningHoursSpecification(),
  sameAs: BUSINESS_SAME_AS,
  containedInPlace: {
    '@type': 'Place',
    '@id': ENTITY_REGISTRY.ids.place,
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Hair Services',
    itemListElement: [
      {
        '@type': 'OfferCatalog',
        name: 'Colour & Blonding',
        itemListElement: [
          {
            '@type': 'Service',
            name: 'Full Head Foils',
            description: 'Precision foiling for bright, defined highlights from root to ends',
          },
          {
            '@type': 'Service',
            name: 'Full Colour',
            description: 'All-over colour transformation with professional-grade products',
          },
          {
            '@type': 'Service',
            name: 'Toning & Glossing',
            description: 'Refresh vibrancy and neutralize unwanted tones',
          },
        ],
      },
      {
        '@type': 'OfferCatalog',
        name: 'Smoothing & Treatments',
        itemListElement: [
          {
            '@type': 'Service',
            name: 'Straight Up Smoothing',
            description: 'Straight Up with QIQI. It grows out. Most clients have it redone every 6 to 9 months.',
          },
          {
            '@type': 'Service',
            name: 'Deep Conditioning',
            description: 'Restore moisture and repair damage',
          },
        ],
      },
      {
        '@type': 'OfferCatalog',
        name: 'Cuts & Styling',
        itemListElement: [
          {
            '@type': 'Service',
            name: 'Precision Cut',
            description: 'Cuts and styling with Jena, one client at a time',
          },
          {
            '@type': 'Service',
            name: 'Blow-Dry & Styling',
            description: 'Professional styling for any occasion',
          },
        ],
      },
    ],
  },
});

export const generateServiceSchema = (service: ServiceData) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: service.name,
  name: service.name,
  description: service.description,
  provider: schemaHairSalonNode(),
  areaServed: AREA_SERVED.map((area) => schemaLocality(area)),
  url: service.url,
});

export const generateProductSchema = (product: ProductData) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    offers: {
      '@type': 'Offer',
      ...(product.url ? { url: canonicalSiteUrl(product.url) } : {}),
      priceCurrency: product.currency || 'AUD',
      price: product.price,
      availability: product.availability
        ? `https://schema.org/${product.availability}`
        : 'https://schema.org/InStock',
      eligibleRegion: {
        '@type': 'Country',
        name: 'Australia',
      },
      shippingDetails: standardShippingDetails(product.price),
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'AU',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 14,
        returnMethod: 'https://schema.org/ReturnByMail',
      },
    },
  };

  if (product.brand) {
    schema.brand = {
      '@type': 'Brand',
      name: product.brand,
    };
  }

  if (product.sku) {
    schema.sku = product.sku;
  }

  if (product.rating) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating.ratingValue,
      reviewCount: product.rating.reviewCount,
    };
  }

  return schema;
};

export const generateFAQPageSchema = (faqs: FAQItem[]) => {
  if (faqs.length === 0) {
    throw new Error('FAQPage schema requires at least one eligible FAQ');
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
};

/**
 * WebPage schema for generic pages - helps search engines understand page context
 */
export const generateWebPageSchema = (data: {
  name: string;
  description: string;
  url: string;
  breadcrumb?: BreadcrumbItem[];
  pageType?: 'WebPage' | 'CollectionPage';
  datePublished?: string;
  dateModified?: string;
}) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': data.pageType ?? 'WebPage',
    name: data.name,
    description: data.description,
    url: data.url,
    isPartOf: {
      '@type': 'WebSite',
      '@id': ENTITY_REGISTRY.ids.webSite,
      name: 'Hair Pinns',
      url: BASE_URL,
    },
  };
  if (data.datePublished) schema.datePublished = data.datePublished;
  if (data.dateModified) schema.dateModified = data.dateModified;
  if (data.breadcrumb && data.breadcrumb.length > 0) {
    schema.breadcrumb = generateBreadcrumbSchema(data.breadcrumb);
  }
  return schema;
};

export const generateBreadcrumbSchema = (items: BreadcrumbItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

export const generateBlogPostSchema = (post: BlogPostData) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${post.url}#article`,
    headline: post.title,
    description: post.description,
    author: schemaAuthor(post.author),
    publisher: schemaPublisher(),
    datePublished: post.datePublished,
    dateModified: post.dateModified || post.datePublished,
    image: post.image,
    url: post.url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': post.url,
    },
    isPartOf: {
      '@type': 'WebSite',
      '@id': ENTITY_REGISTRY.ids.webSite,
    },
  };

  if (post.wordCount) {
    schema.wordCount = post.wordCount;
  }
  if (post.articleSection) schema.articleSection = post.articleSection;
  if (post.about) schema.about = { '@type': 'Service', name: post.about };

  return schema;
};


/**
 * Generate HowTo schema for step-by-step tutorials
 * Optimized for AI search engines and featured snippets
 */
export const generateHowToSchema = (howTo: HowToData) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: howTo.name,
    description: howTo.description,
    step: howTo.step.map((stepItem, index) => {
      const step: any = {
        '@type': 'HowToStep',
        position: index + 1,
        name: stepItem.name,
        text: stepItem.text,
      };
      if (stepItem.image) {
        step.image = stepItem.image;
      }
      return step;
    }),
  };

  if (howTo.totalTime) {
    schema.totalTime = howTo.totalTime;
  }

  if (howTo.tool && howTo.tool.length > 0) {
    schema.tool = howTo.tool.map((tool) => ({
      '@type': 'HowToTool',
      name: tool.name,
    }));
  }

  if (howTo.supply && howTo.supply.length > 0) {
    schema.supply = howTo.supply.map((supply) => ({
      '@type': 'HowToSupply',
      name: supply.name,
    }));
  }

  return schema;
};


/**
 * Person schema for Jena Pinn, E-E-A-T author authority.
 * Emitted on every blog post authored by Jena and referenced by `author` in
 * Article/BlogPosting schemas via the Meet Jena bio URL.
 */
export const generateJenaPersonSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': ENTITY_REGISTRY.ids.jena,
  name: ENTITY_REGISTRY.person.name,
  jobTitle: 'Hair Stylist, Colourist & Founder of Hair Pinns',
  description:
    'Jena Pinn is the founder and stylist behind Hair Pinns in Bangor. She established Hair Pinns in December 2009 and works across colour, foils, smoothing treatments, cuts, and styling.',
  url: `${BASE_URL}/blog/meet-jena-15-years-sutherland-shire`,
  image: LOGO_URL,
  worksFor: {
    '@type': 'Organization',
    '@id': ENTITY_REGISTRY.ids.organization,
    name: ENTITY_REGISTRY.business.name,
    url: BASE_URL,
  },
  knowsAbout: [
    'Hair colouring',
    'Full Head Foils',
    'Foil highlights',
    'Colour correction',
    'Box dye recovery',
    'Keratin smoothing',
    'Straight Up Smoothing',
    'QIQI Vega smoothing',
    'Bond repair',
    'Sutherland Shire hair salons',
  ],
  hasOccupation: {
    '@type': 'Occupation',
    name: 'Hairdresser',
    occupationLocation: schemaAdministrativeArea('Sutherland Shire'),
    skills:
      'Colour correction, foils, smoothing treatments, cut and finish, bond repair',
  },
  sameAs: [
    ENTITY_REGISTRY.profiles.fresha.professionalUrl,
    ENTITY_REGISTRY.profiles.instagram,
    ENTITY_REGISTRY.profiles.facebook,
  ],
});

/**
 * Backward-compatible knowledge-graph entry point. Entity facts are owned by
 * generateOrganizationSchema; callers must not maintain a second Organization.
 */
export const generateKnowledgeGraphSchema = () => generateOrganizationSchema();

/**
 * Store schema for Australia-wide online retail presence
 * Signals national hair product retailer to search engines
 */
export const generateStoreSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Store',
  additionalType: 'https://schema.org/OnlineStore',
  '@id': ENTITY_REGISTRY.ids.store,
  parentOrganization: {
    '@id': ENTITY_REGISTRY.ids.organization,
  },
  name: ENTITY_REGISTRY.business.name,
  brand: [
    { '@type': 'Brand', name: 'Juuce' },
    { '@type': 'Brand', name: 'Pure' },
    { '@type': 'Brand', name: 'QIQI' },
    { '@type': 'Brand', name: 'Wet Brush' },
    { '@type': 'Brand', name: 'Poppet Locks' },
    { '@type': 'Brand', name: 'Aromaganic' },
    { '@type': 'Brand', name: 'Brushworx' },
    { '@type': 'Brand', name: 'Silver Bullet' },
  ],
  description:
    'Australia-wide hair care retailer. Picked by Jena since 2009. Free shipping over $150. Juuce, Pure, QIQI, Wet Brush, Poppet Locks, Aromaganic, Brushworx and Silver Bullet. Ships to every state and territory.',
  url: BASE_URL,
  image: LOGO_URL,
  telephone: SALON_PHONE,
  address: {
    '@type': 'PostalAddress',
    ...SALON_ADDRESS,
  },
  areaServed: {
    '@type': 'Country',
    name: 'Australia',
  },
  ...PAYMENT_FIELDS,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Hair Care Products Australia',
    itemListElement: [
      {
        '@type': 'OfferCatalog',
        name: 'Hair Care Products',
        description: 'Professional hair care products picked by Jena, shipped Australia-wide',
      },
    ],
  },
  priceRange: '$$',
});

/**
 * Enhanced Product Schema for AEO
 * Complete product information optimized for AI understanding
 */
export interface EnhancedProductData extends ProductData {
  /**
   * Canonical product page URL. Used for both schema `@id` and `offers.url`.
   * If omitted, falls back to a SKU-based URL which Google can't resolve to
   * a buyable page and will downgrade Merchant Listings eligibility.
   */
  url?: string;
  category?: string;
  productID?: string;
  mpn?: string;
  gtin?: string;
  color?: string;
  size?: string;
  weight?: string;
  manufacturer?: string;
  requiresShipping?: boolean;
  inProductGroupWithID?: string;
  additionalProperty?: Array<{
    name: string;
    value: string;
  }>;
}

export const generateEnhancedProductSchema = (product: EnhancedProductData) => {
  const rawImages = Array.isArray(product.image) ? product.image : (product.image ? [product.image] : []);
  const imageUrls = rawImages.filter((url): url is string => typeof url === "string" && url.length > 0);

  const canonicalUrl = product.url
    ? canonicalSiteUrl(product.url)
    : `${BASE_URL}/products/${product.sku || product.productID || ''}`;

  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': canonicalUrl,
    name: product.name,
    description: product.description,
    image: imageUrls.length > 0 ? imageUrls : [`${BASE_URL}/og-product.jpg`],
    ...(product.brand?.trim() ? { brand: {
      '@type': 'Brand',
      name: product.brand.trim(),
      ...(product.brand.trim().toLocaleLowerCase('en-AU') === 'hair pinns'
        ? { url: BASE_URL }
        : {}),
    } } : {}),
    category: product.category || 'Hair Care',
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: product.currency || 'AUD',
      price: product.price,
      availability: product.availability
        ? `https://schema.org/${product.availability}`
        : 'https://schema.org/InStock',
      // Australia-only fulfilment. `eligibleRegion` tells search engines and
      // Merchant Center that this offer is valid for AU customers only;
      // `ineligibleRegion` (implicit via omission) means international
      // searchers don't see Shopping ads or rich results. Hair Pinns does
      // not ship overseas so this is the truthful, deliberate signal.
      eligibleRegion: {
        '@type': 'Country',
        name: 'Australia',
      },
      areaServed: {
        '@type': 'Country',
        name: 'AU',
      },
      ...(product.requiresShipping === false ? {} : {
        shippingDetails: standardShippingDetails(product.price),
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: 'AU',
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 14,
          returnMethod: 'https://schema.org/ReturnByMail',
        },
      }),
      seller: {
        '@type': 'Organization',
        name: 'Hair Pinns',
        url: BASE_URL,
        areaServed: {
          '@type': 'Country',
          name: 'Australia',
        },
      },
    },
  };

  if (product.sku) {
    schema.sku = product.sku;
  }

  if (product.productID) {
    schema.productID = product.productID;
  }

  if (product.mpn) {
    schema.mpn = product.mpn;
  }

  const gtinDigits = (product.gtin || '').replace(/\D/g, '');
  const gtinKey = ({ 8: 'gtin8', 12: 'gtin12', 13: 'gtin13', 14: 'gtin14' } as Record<number, string>)[gtinDigits.length];
  if (gtinKey) {
    schema[gtinKey] = gtinDigits;
  }

  if (product.color) {
    schema.color = product.color;
  }

  if (product.size) {
    schema.size = product.size;
  }

  if (product.weight) {
    schema.weight = product.weight;
  }

  if (product.manufacturer) {
    schema.manufacturer = {
      '@type': 'Organization',
      name: product.manufacturer,
    };
  }

  if (product.rating) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating.ratingValue.toString(),
      reviewCount: product.rating.reviewCount.toString(),
      bestRating: '5',
      worstRating: '1',
    };
  }

  if (product.additionalProperty && product.additionalProperty.length > 0) {
    schema.additionalProperty = product.additionalProperty.map((prop) => ({
      '@type': 'PropertyValue',
      name: prop.name,
      value: prop.value,
    }));
  }

  return schema;
};

/**
 * Enhanced Service Schema for AEO
 * Complete service information with provider details, pricing, and availability
 */
export interface EnhancedServiceData extends ServiceData {
  price?: string;
  priceCurrency?: string;
  duration?: string;
  audience?: {
    audienceType?: string;
    geographicArea?: string;
  };
  hoursAvailable?: Array<{
    dayOfWeek: string;
    opens: string;
    closes: string;
  }>;
}

export const generateEnhancedServiceSchema = (service: EnhancedServiceData) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${service.url}#service`,
    serviceType: service.name,
    name: service.name,
    description: service.description,
    provider: {
      ...schemaHairSalonNode(),
      image: LOGO_URL,
      geo: {
        '@type': 'GeoCoordinates',
        latitude: SALON_GEO.latitude,
        longitude: SALON_GEO.longitude,
      },
      priceRange: '$$',
    },
    areaServed: AREA_SERVED.map((area) => schemaLocality(area)),
    url: service.url,
  };

  if (service.price) {
    // Hair Pinns salon services are bookable in AUD by Australian customers only.
    // Matches the product Offer eligibleRegion so the whole site signals
    // "Australian market" consistently.
    schema.offers = {
      '@type': 'Offer',
      price: service.price,
      priceCurrency: service.priceCurrency || 'AUD',
      availability: 'https://schema.org/InStock',
      eligibleRegion: {
        '@type': 'Country',
        name: 'Australia',
      },
      areaServed: {
        '@type': 'Country',
        name: 'AU',
      },
      url: service.url,
    };
  }

  // Service has no duration property. Keep the input for callers, and do not
  // emit a field schema.org cannot read.

  if (service.audience) {
    schema.audience = {
      '@type': 'Audience',
      audienceType: service.audience.audienceType || 'General Public',
      geographicArea: service.audience.geographicArea || schemaAdministrativeArea('Sutherland Shire'),
    };
  }

  if (service.hoursAvailable && service.hoursAvailable.length > 0) {
    schema.hoursAvailable = service.hoursAvailable.map((hours) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: hours.dayOfWeek,
      opens: hours.opens,
      closes: hours.closes,
    }));
  }

  return schema;
};

/**
 * CollectionPage Schema for AEO
 * Optimizes collection pages for AI understanding
 */
export interface CollectionPageData {
  name: string;
  description: string;
  url: string;
  image?: string;
  numberOfItems?: number;
  items?: Array<{
    name: string;
    description: string;
    url: string;
    image?: string;
    price?: string;
    currency?: string;
    availability?: 'InStock' | 'BackOrder' | 'OutOfStock';
  }>;
}

export const generateCollectionPageSchema = (collection: CollectionPageData) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${collection.url}#collection`,
    name: collection.name,
    description: collection.description,
    url: collection.url,
    mainEntity: {
      '@type': 'ItemList',
      name: collection.name,
      description: collection.description,
      numberOfItems: collection.numberOfItems || (collection.items ? collection.items.length : 0),
    },
  };

  if (collection.image) {
    schema.image = collection.image;
  }

  if (collection.items && collection.items.length > 0) {
    schema.mainEntity.itemListElement = collection.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      // Collection pages describe a list; merchant offers belong on product pages.
      name: item.name,
      url: item.url,
      item: {
        ...listItemReference(item.url, item.name),
        ...(item.description ? { description: item.description } : {}),
        ...(item.image ? { image: item.image } : {}),
      },
    }));
  }

  return schema;
};

/**
 * ItemList schema for search results page
 * Helps search engines understand product listings
 */
export const generateSearchResultsItemListSchema = (data: {
  query: string;
  url: string;
  items: Array<{
    name: string;
    url: string;
    image?: string;
    price?: number;
    currency?: string;
  }>;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `Search results for "${data.query}"`,
  description: `Salon-quality hair care products. Shipped Australia-wide. Free shipping over $150.`,
  url: data.url,
  numberOfItems: data.items.length,
  itemListElement: data.items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    url: `${BASE_URL}${item.url.startsWith('/') ? '' : '/'}${item.url}`,
    image: item.image,
  })),
});

/**
 * ItemList schema for blog index
 * Helps search engines understand blog post listings
 */
export const generateBlogItemListSchema = (items: Array<{
  name: string;
  url: string;
  datePublished?: string;
}>) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Advice from Jena | Hair Pinns Blog',
  description: 'Expert hair care tips and product advice from Jena at Hair Pinns. Salon-quality recommendations for Australian hair. Shipped Australia-wide.',
  url: `${BASE_URL}/blog`,
  numberOfItems: items.length,
  itemListElement: items.map((item, index) => {
    const url = item.url.startsWith('http') ? item.url : `${BASE_URL}${item.url.startsWith('/') ? '' : '/'}${item.url}`;
    return {
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url,
      item: listItemReference(url, item.name),
    };
  }),
});

/**
 * ItemList schema for the /services index page.
 * Groups every bookable service so search engines + AI overviews understand
 * the full menu and can surface sitelinks/structured answers to
 * "what services does Hair Pinns offer" and "how much does X cost".
 */
export const generateServiceItemListSchema = (items: Array<{
  name: string;
  url: string;
  description?: string;
  price?: string; // numeric only, e.g. "324"
}>) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Hair Salon Services | Hair Pinns Bangor',
  description: 'Smoothing treatments, foil packages, colouring, cuts, kids & formal styling at Hair Pinns in Bangor, NSW. Book online with Jena.',
  url: `${BASE_URL}/services`,
  numberOfItems: items.length,
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Service',
      name: item.name,
      url: item.url.startsWith('http') ? item.url : `${BASE_URL}${item.url.startsWith('/') ? '' : '/'}${item.url}`,
      ...(item.description && { description: item.description }),
      provider: schemaHairSalonNode(),
      ...(item.price && {
        offers: {
          '@type': 'Offer',
          price: item.price,
          priceCurrency: 'AUD',
          availability: 'https://schema.org/InStock',
        },
      }),
    },
  })),
});

/**
 * Canonical physical Place for the Bangor studio. Area pages reference the
 * HairSalon entity and use areaServed; they must not manufacture a venue in
 * each suburb.
 */
export const generatePlaceSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Place',
  '@id': ENTITY_REGISTRY.ids.place,
  name: `${ENTITY_REGISTRY.business.name} Bangor studio`,
  description: ENTITY_REGISTRY.business.publicPositioning,
  url: BASE_URL,
  address: {
    '@type': 'PostalAddress',
    ...SALON_ADDRESS,
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: SALON_GEO.latitude,
    longitude: SALON_GEO.longitude,
  },
  hasMap: ENTITY_REGISTRY.profiles.google.profileUrl,
});

export const generateEnhancedLocalBusinessSchema = (pageUrl?: string) => {
  const baseSchema = generateLocalBusinessSchema(pageUrl);

  // Two distinct surfaces in one schema:
  //   - The salon (HairSalon): hyper-local, 25km from Bangor. `serviceArea`
  //     stays as the GeoCircle so Google Maps / "near me" queries route
  //     correctly.
  //   - Product e-commerce: nationally available across AU. Payment fields
  //     live on the HairSalon and Store, which are the LocalBusiness types
  //     that can carry them.
  const freshaProof = getPublishableProofById('fresha-venue-rating');
  const freshaRating = freshaProof?.value?.rating;
  const freshaCount = freshaProof?.value?.reviewCount;

  return {
    ...baseSchema,
    hasMap: ENTITY_REGISTRY.profiles.google.profileUrl,
    ...(typeof freshaRating === 'number' && typeof freshaCount === 'number'
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: freshaRating,
            reviewCount: freshaCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    serviceArea: {
      '@type': 'GeoCircle',
      geoMidpoint: {
        '@type': 'GeoCoordinates',
        latitude: SALON_GEO.latitude,
        longitude: SALON_GEO.longitude,
      },
      // GeoCircle.geoRadius accepts text. Distance.value and unitCode are not
      // properties of Distance, so a distance object is unreadable.
      geoRadius: '25 km',
    },
  };
};

/**
 * Author Schema for Jena Pinn (E-E-A-T)
 * Establishes expertise and authority for Google rankings
 */
export const generateAuthorSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': ENTITY_REGISTRY.ids.jena,
  name: ENTITY_REGISTRY.person.name,
  jobTitle: 'Salon Owner and Hair Care Specialist',
  worksFor: schemaHairSalonNode(),
  knowsAbout: [
    'Hair Colouring',
    'Full Head Foils',
    'Keratin Smoothing Treatments',
    'Hair Care Products',
    'Foiling and Highlights',
    'Precision Hair Cutting',
  ],
  description: 'Jena has been doing hair since 2009. She runs Hair Pinns salon in Bangor, Sutherland Shire, and stocks only products she uses on her own clients.',
  address: {
    '@type': 'PostalAddress',
    ...SALON_ADDRESS,
  },
  sameAs: [
    ENTITY_REGISTRY.profiles.fresha.professionalUrl,
    ENTITY_REGISTRY.profiles.instagram,
    ENTITY_REGISTRY.profiles.facebook,
  ],
});

/**
 * Opening hours from centralised config for schema use
 */
export const getOpeningHoursSpecification = () =>
  getRegistryOpeningHoursSpecification();

/**
 * DefinedTermSet schema for /glossary, gives AI overviews and search
 * engines a structured definition list to cite for "what is X" queries.
 */
export const generateDefinedTermSetSchema = (terms: Array<{
  id: string;
  term: string;
  definition: string;
}>) => ({
  '@context': 'https://schema.org',
  '@type': 'DefinedTermSet',
  '@id': `${BASE_URL}/glossary#termset`,
  name: 'Hair Care Glossary | Hair Pinns',
  description: 'Plain-English definitions of common hair-care terms, treatments, colour techniques and products, from Jena at Hair Pinns Bangor.',
  url: `${BASE_URL}/glossary`,
  hasDefinedTerm: terms.map((t) => ({
    '@type': 'DefinedTerm',
    '@id': `${BASE_URL}/glossary#${t.id}`,
    name: t.term,
    description: t.definition,
    inDefinedTermSet: `${BASE_URL}/glossary#termset`,
    url: `${BASE_URL}/glossary#${t.id}`,
  })),
});
