import smoothingImage from "@/assets/blog/straight-up-after-1200.webp";
import everydayImage from "@/assets/images/Juuce-038.webp";
import repairImage from "@/assets/blog/heat-protection-products.webp";
import seasonsImage from "@/assets/blog/hydration-bundle.webp";
import giftsImage from "@/assets/blog/wet-brush-collection.webp";

export type BlogTopicSlug = "smoothing" | "colour" | "everyday" | "repair" | "seasons" | "kids-events" | "gifts-products" | "salon";

export interface BlogTopic {
  slug: BlogTopicSlug;
  title: string;
  description: string;
  blurb: string;
  /** Optional SERP meta. Used when the visible blurb would make a short description. */
  metaDescription?: string;
  serviceHub?: { label: string; href: string };
  image: string;
  imageAlt: string;
  keywords: string[];
  slugs: string[];
}

export const blogTopicNav = [
  { slug: "smoothing" as const, title: "Smoothing and Straight Up", blurb: "What Straight Up Smoothing is, who it suits, and how to look after it." },
  { slug: "colour" as const, title: "Colour and blonde", blurb: "Foils, toners and how to keep coloured hair looking like it did in the chair." },
  { slug: "everyday" as const, title: "Everyday hair care", blurb: "Wash days, conditioners and which bottle to use first." },
  { slug: "repair" as const, title: "Repair and heat", blurb: "Heat protection, bond repair and what to do when hair feels tired." },
  { slug: "seasons" as const, title: "Summer and winter", blurb: "Beach days, winter air and what Jena changes with the weather." },
  { slug: "kids-events" as const, title: "Kids, formals and events", blurb: "Formals, parties and how to plan the appointment before the day." },
  { slug: "gifts-products" as const, title: "Gifts and product picks", blurb: "Gifts, brushes and the products Jena actually sends people home with." },
  { slug: "salon" as const, title: "The salon and local", blurb: "The Bangor salon, extensions and finding Hair Pinns from nearby suburbs." },
];

export const blogTopics: BlogTopic[] = [
  {
    slug: "smoothing",
    title: "Smoothing and Straight Up",
    description: "Straight Up Smoothing, keratin and frizz control.",
    blurb: "Straight Up grows out, suits all hair types, and here is how to look after it.",
    serviceHub: {"label":"Straight Up Smoothing","href":"/straight-up-smoothing"},
    image: smoothingImage,
    imageAlt: "Long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy",
    keywords: ["straight up","smoothing","keratin","qiqi","vega","frizz"],
    slugs: [
        "whats-a-straight-up-smoothing-treatment",
        "truth-about-shampoo-after-straight-up-treatment",
        "keratin-vs-brazilian-blowout-vs-straight-up",
        "how-long-does-keratin-smoothing-last",
        "keratin-smoothing-sydney-prices-brands",
        "qiqi-vega-vs-nanoplasty-whats-the-difference",
        "say-goodbye-to-frizzy-hair-march-2025",
        "beating-frizz-sydney-humidity",
        "qiqi-bare-repair-oil-shine-strength-smoothness"
    ],
  },
  {
    slug: "colour",
    title: "Colour and blonde",
    description: "Colour, foils, toning and looking after coloured hair.",
    blurb: "Foils, toners and how to keep coloured hair looking like it did in the chair.",
    serviceHub: {"label":"Colour packages","href":"/services/colouring-packages/mid-length-colour-package"},
    image: "/blog-images/long-blonde-1200.webp",
    imageAlt: "Long blonde hair from behind in the Hair Pinns salon chair",
    keywords: ["colour","blonde","foils","toner","highlights"],
    slugs: [
        "coloured-hair-care-routine",
        "summer-hair-care-coloured-hair",
        "how-much-full-head-foils-cost-sydney",
        "the-7-colouring-mistakes-i-see-every-week",
        "how-to-recover-hair-from-box-dye-damage",
        "salon-foils-vs-box-dye-highlights-at-home",
        "permanent-vs-semi-permanent-vs-demi-permanent-vs-gloss",
        "best-shampoo-colour-treated-hair-australia",
        "can-you-use-purple-shampoo-every-day"
    ],
  },
  {
    slug: "everyday",
    title: "Everyday hair care",
    description: "Washing, shampoo, conditioner and how to use your products.",
    blurb: "Wash days, conditioners and which bottle to use first.",
    metaDescription: "Everyday hair care guides on wash days, shampoo, conditioner, leave-in products and which bottle to use first. Written by Jena at Hair Pinns in Bangor.",
    
    image: everydayImage,
    imageAlt: "Juuce bottles on the Hair Pinns shelf",
    keywords: ["shampoo","conditioner","wash","juuce","routine"],
    slugs: [
        "fine-flat-hair-sydney-humidity",
        "how-often-should-you-wash-your-hair",
        "how-often-should-you-replace-your-shampoo",
        "sulfate-free-shampoo-australia",
        "juuce-vs-pure-organic-shampoo",
        "when-do-i-use-a-leave-in-conditioner",
        "scalp-buildup-how-to-reset-hair",
        "home-hair-care-myths-stylist-wishes-youd-stop",
        "how-to-use-juuce-hair-products",
        "how-to-apply-hair-finishing-products",
        "which-juuce-range-is-best-for-you-quiz",
        "what-is-lamellar-vitality-technology",
        "the-secret-behind-that-steamy-towel-moment",
        "quench-your-hairs-thirst-hydration-bundle",
        "smooth-seal-strengthen-pure-precious-ends"
    ],
  },
  {
    slug: "repair",
    title: "Repair and heat",
    description: "Heat protection, bond repair and damage.",
    blurb: "Heat protection, bond repair and what to do when hair feels tired.",
    
    image: repairImage,
    imageAlt: "Heat protection products stocked at Hair Pinns",
    keywords: ["heat","repair","bond","damage","olaplex"],
    slugs: [
        "prevent-heat-damage-on-your-hair",
        "why-heat-protection-is-essential",
        "bond-repair-vs-protein-treatment-difference",
        "olaplex-vs-k18-vs-juuce-bond-repair",
        "whats-the-best-hairspray-to-use"
    ],
  },
  {
    slug: "seasons",
    title: "Summer and winter",
    description: "Looking after your hair through Sydney's seasons.",
    blurb: "Beach days, winter air and what Jena changes with the weather.",
    
    image: seasonsImage,
    imageAlt: "Juuce hydration products from the Hair Pinns shelf",
    keywords: ["summer","winter","beach","humidity","season"],
    slugs: [
        "summer-hair-care-australia-beach-sun-salt",
        "winter-hair-care-sydney-2026",
        "winter-weather-hair-care-sydney"
    ],
  },
  {
    slug: "kids-events",
    title: "Kids, formals and events",
    description: "Formals, parties, kids' hair and planning ahead.",
    blurb: "Formals, parties and how to plan the appointment before the day.",
    serviceHub: {"label":"Kids formal hair","href":"/services/kids-formal/high-school-formal-hairstyle"},
    image: "/blog-images/blonde-bun-1200.webp",
    imageAlt: "A blonde formal bun from the side, done in the Hair Pinns chair",
    keywords: ["formal","kids","event","party","school"],
    slugs: [
        "school-formal-hair-trends-2026",
        "plan-hair-appointment-before-event",
        "kids-hair-gift-ideas"
    ],
  },
  {
    slug: "gifts-products",
    title: "Gifts and product picks",
    description: "Christmas gifts, brushes and what to buy.",
    blurb: "Gifts, brushes and the products Jena actually sends people home with.",
    metaDescription: "Gifts, brushes and the products Jena actually sends people home with. Hair gift guides and product picks written by Jena at Hair Pinns in Bangor.",
    serviceHub: {"label":"Gift sets","href":"/collections/haircare-bundles-gift-sets"},
    image: giftsImage,
    imageAlt: "Wet brushes from the Hair Pinns shelf",
    keywords: ["gift","christmas","present","brush","buy"],
    slugs: [
        "christmas-hair-gifts-2026",
        "small-hair-gifts-under-30",
        "best-hair-products-australia-2025",
        "where-to-buy-salon-hair-products-australia",
        "hair-products-melbourne-brisbane-perth-australia",
        "salon-vs-supermarket-hair-products",
        "why-wet-brush-is-a-must-have",
        "your-hair-deserves-the-best-wet-brush",
        "wet-brush-vs-tangle-teezer"
    ],
  },
  {
    slug: "salon",
    title: "The salon and local",
    description: "About Jena, the Bangor salon, extensions and your local area.",
    blurb: "The Bangor salon, extensions and finding Hair Pinns from nearby suburbs.",
    serviceHub: {"label":"Salon services","href":"/services"},
    image: "/blog-images/salon-interior-1200.webp",
    imageAlt: "The Hair Pinns salon in Bangor, with chairs, basins and the product wall",
    keywords: ["bangor","salon","jena","extensions","sauna"],
    slugs: [
        "meet-jena-15-years-sutherland-shire",
        "best-hair-salon-bangor",
        "best-hair-salon-near-menai",
        "best-hair-salon-near-illawong",
        "best-hair-salon-near-sutherland",
        "best-hair-salon-near-cronulla",
        "best-hair-salon-near-como",
        "best-hair-salon-near-miranda",
        "best-hair-salon-near-engadine",
        "sutherland-shire-hair-salon-guide",
        "hair-extensions-bangor",
        "when-should-you-get-a-haircut",
        "what-is-an-infrared-sauna",
        "5-ways-infrared-sauna-boosts-hair-skin-glow",
        "infrared-sauna-for-hair-scalp-health"
    ],
  }
];

const topicBySlug = new Map(blogTopics.flatMap((topic) => topic.slugs.map((slug) => [slug, topic] as const)));

export const topicForPost = (slug: string): BlogTopic | undefined => topicBySlug.get(slug);

export const topicByKey = (slug: string): BlogTopic | undefined => blogTopics.find((topic) => topic.slug === slug);

export const pinnedGuideSlugs = [
  "whats-a-straight-up-smoothing-treatment",
  "coloured-hair-care-routine",
  "how-to-use-juuce-hair-products",
] as const;

export const straightUpGuideSlugs = [
  "whats-a-straight-up-smoothing-treatment",
  "truth-about-shampoo-after-straight-up-treatment",
  "how-long-does-keratin-smoothing-last",
  "keratin-vs-brazilian-blowout-vs-straight-up",
  "keratin-smoothing-sydney-prices-brands",
] as const;

/** Shopify journal posts have no local file. Used until a topic tag exists in Shopify. */
export const shopifyTopicFallbacks: Record<string, BlogTopicSlug> = {
  "coloured-hair-care-routine": "colour",
  "how-to-use-juuce-hair-products": "everyday",
  "how-to-apply-hair-finishing-products": "everyday",
  "small-hair-gifts-under-30": "gifts-products",
};

export const shopifyHeroFallbacks: Record<string, { src: string; alt: string }> = {
  "coloured-hair-care-routine": {
    src: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-013.jpg?v=1744178584",
    alt: "Juuce Radiant Colour Shampoo bottle",
  },
  "how-to-use-juuce-hair-products": {
    src: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-091.jpg?v=1747026587",
    alt: "Juuce hair care bottles from the Hair Pinns shelf",
  },
  "how-to-apply-hair-finishing-products": {
    src: everydayImage,
    alt: "Juuce finishing products on the salon shelf",
  },
  "small-hair-gifts-under-30": {
    src: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-064.jpg?v=1744178553",
    alt: "A small hair gift product from Hair Pinns",
  },
};
