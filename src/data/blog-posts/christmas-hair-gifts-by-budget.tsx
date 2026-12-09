import { BlogPostTemplate } from "@/pages/BlogPost";

const post = {
  "slug": "christmas-hair-gifts-by-budget",
  "title": "Christmas hair gifts for four different budgets",
  "seoTitle": "Christmas Hair Gifts by Budget | Hair Pinns Bangor",
  "excerpt": "Four useful Christmas hair gifts from the Hair Pinns salon shelf, from little stocking fillers to styling brushes and Juuce gift packs.",
  "metaDescription": "Find useful Christmas hair gifts from Hair Pinns in Bangor, from small stocking fillers to styling brushes and Juuce gift packs. Shop online or collect locally.",
  "category": "Seasonal",
  "date": "10 December 2026",
  "publishedDate": "2026-12-10",
  "readTime": "3 min read",
  "image": "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/20868.jpg?v=1795215641",
  "imageAlt": "Juuce Christmas Tote Pack",
  "author": "Jena Pinn",
  "content": {
    "introduction": "Still working through your Christmas list? I thought I'd share a few things from the salon shelf that make useful gifts, whatever you're looking to spend. These are four easy ideas, from a little stocking filler to something a bit more special.",
    "sections": [
      {
        "heading": "Under $15: a useful little extra",
        "content": "The [Soft Head Towel](https://hairpinns.com/products/soft-towel/) is $9.95 and the [Purple Wide Tooth Comb](https://hairpinns.com/products/purple-wide-tooth-combs/) is $4.95. They're $14.90 together, bought separately. A nice little combination for a stocking, a gym bag or someone heading away over the holidays."
      },
      {
        "heading": "Under $35: a brush they'll reach for",
        "content": "If they love a blow-dry, the [Brushworx Mystique Round Brush](https://hairpinns.com/products/brushworx-mystique-round-brush/) comes in four sizes, from $25.95. If they prefer a vented brush for drying, the [Wet Brush Speed Dry](https://hairpinns.com/products/wet-brush-speed-dry/) is $26.95. Pick the one that fits how they actually style their hair."
      },
      {
        "heading": "Around $70: a ready-to-gift hair care routine",
        "content": "The [Juuce Christmas Trio Packs](https://hairpinns.com/products/christmas-packs/) start at $69.95 and include shampoo, conditioner and a leave-in treatment. Check the current range options before choosing and go with the one that suits their hair."
      },
      {
        "heading": "Around $120: something a little more special",
        "content": "The [Juuce Christmas Tote Pack](https://hairpinns.com/products/juuce-christmas-tote-pack-hydrate/) is $119.95, with six hair care products and a black quilted tote. If they already love Juuce or want to refresh their routine, it's a handy gift all in one."
      },
      {
        "heading": "If you're shopping close to Christmas",
        "content": "You can shop online, and free local pickup is available in Bangor. If you'd like your gift wrapped, just ask when ordering. For delivery, check the shipping estimates for your destination before you pay. I can't promise a Christmas arrival date, so don't leave it to the last minute if you're ordering interstate."
      }
    ],
    "closing": "[Browse Christmas gifts and bundles](https://hairpinns.com/collections/haircare-bundles-gift-sets/) or [shop brushes and accessories](https://hairpinns.com/collections/hair-tools-brushes/). Prices and availability are current when written and may change. Prices exclude any applicable delivery charges.",
    "faqSection": [
      {
        "question": "What can I buy for under $15?",
        "answer": "The Soft Head Towel and Purple Wide Tooth Comb cost $14.90 together at the time of writing, sold separately."
      },
      {
        "question": "Can I pick up a Christmas gift from Hair Pinns?",
        "answer": "Yes, free local pickup is available in Bangor. Wait for confirmation that your order is ready before visiting."
      },
      {
        "question": "Can I have my gift wrapped?",
        "answer": "Free gift wrapping is available on request; ask when ordering."
      }
    ]
  }
} as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
