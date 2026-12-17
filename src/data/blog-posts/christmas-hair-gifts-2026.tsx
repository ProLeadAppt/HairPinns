import { BlogPostTemplate } from "@/pages/BlogPost";

const post = {
  "slug": "christmas-hair-gifts-2026",
  "title": "Christmas hair gifts, without the guesswork",
  "excerpt": "Christmas packs are sold out. Wet Brushes are limited stock, and one Bond Blonde tote bag is left.",
  "metaDescription": "Christmas packs are sold out. Wet Brushes are limited stock, and one Bond Blonde tote bag is left at Hair Pinns.",
  "category": "Seasonal",
  "date": "5 September 2026",
  "publishedDate": "2026-09-05",
  "updatedDate": "2026-12-17",
  "readTime": "3 min read",
  "image": "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/C032E8E9-A3EC-4E52-B2BA-DDB30BF770B3.png?v=1788442670",
  "author": "Jena Pinn",
  "draftReview": {
    "approver": "Jena",
    "items": [
      "Christmas packs are sold out, including the Juuce trios, Pure packs and the other Christmas bundles.",
      "Wet Brushes: limited stock, only a few left. No exact count.",
      "One Bond Blonde tote bag is left.",
      "Promo sentence, one place in the Christmas guide: 15% off your second Pure product. Confirm whether this is any second item or only a second Pure product.",
      "Contact line: Text Jena on the salon mobile."
    ]
  },
  "content": {
    "introduction": "The Christmas packs have sold out. That includes the Juuce trios, the Pure packs and the other Christmas bundles.\n\nWhat's still here is smaller. Wet Brushes are limited stock, only a few left. One Bond Blonde tote bag is left.",
    "sections": [
      {
        "heading": "One less wrapping job",
        "content": "Gift wrapping is free if you'd like it. Ask when you order and let me know which items are gifts so we can confirm what you need.\n\nFree local pickup is available too. Confirm the collection arrangements and wait until your order is ready before coming in. If you're ordering for delivery, check the current delivery information before paying so you can plan around your destination."
      },
      {
        "heading": "Don't forget your own hair",
        "content": "If you'd like your hair done before Christmas, plan ahead. Think about the service you need, then check the current appointment options. It's one less thing to squeeze into December.",
        "booking": true
      }
    ],
    "quickAnswer": {
      "question": "What Christmas hair gifts are left at Hair Pinns?",
      "answer": "The Christmas packs are sold out. Wet Brushes are limited stock, only a few left, and one Bond Blonde tote bag is left. Gift wrapping is free on request, and local pickup is free."
    },
    "keyTakeaways": [
      "The Christmas packs, including the Juuce trios and Pure packs, are sold out.",
      "Wet Brushes are limited stock. Only a few are left.",
      "One Bond Blonde tote bag is left.",
      "Ask for free gift wrapping, and confirm local pickup before you come in."
    ],
    "faqSection": [
      {
        "question": "Can I have my gift wrapped?",
        "answer": "Yes. Gift wrapping is free on request. Ask when ordering and let Jena know which items are gifts so the details can be confirmed."
      },
      {
        "question": "Can I collect my order locally?",
        "answer": "Free local pickup is available. Confirm the collection arrangements and wait for confirmation that your order is ready before coming in."
      },
      {
        "question": "Are the two brushes in the photograph a set?",
        "answer": "No. The brushes are sold individually. Check the product page for current colour options and details."
      }
    ],
    "choices": [
      {
        "heading": "Want a Wet Brush?",
        "content": "Wet Brushes are limited stock. Only a few left. Brushes are sold individually.",
        "label": "View Wet Brushes",
        "href": "/collections/wet-brush-detanglers"
      },
      {
        "heading": "Looking for the tote bag?",
        "content": "One Bond Blonde tote bag is left.",
        "label": "View the tote",
        "href": "/products/juuce-christmas-tote-pack-hydrate"
      },
      {
        "heading": "Want something else?",
        "content": "The Christmas packs are sold out. Have a look at the rest of the shelf for what is still available.",
        "label": "Open the shop",
        "href": "/collections"
      },
      {
        "heading": "Prefer a salon gift card?",
        "content": "Fresha gift cards can be used in the salon on services or products. They expire after 3 years.",
        "label": "Salon gift cards",
        "href": "/booking"
      }
    ],
    "closing": "If you still need a little something, start with a Wet Brush or the Bond Blonde tote."
  },
  "cta": {
    "type": "product",
    "productPath": "/collections",
    "customText": "Browse the shelf"
  },
  "layout": "gift-guide",
  "imageAlt": "Pink and purple Wet Brush Pro Paddle Detangler brushes, sold individually",
  "imageCaption": "Brushes are sold individually. Check current colours on the product page."
} as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
