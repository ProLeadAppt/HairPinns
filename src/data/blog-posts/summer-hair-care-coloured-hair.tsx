import { BlogPostTemplate } from "@/pages/BlogPost";

const post = {
  "slug": "summer-hair-care-coloured-hair",
  "title": "How to keep your freshly coloured hair looking good over summer",
  "seoTitle": "Summer Hair Care for Coloured Hair | Hair Pinns",
  "excerpt": "Keep your fresh colour looking good through Christmas parties, beach days and swimming pools with five simple summer hair care tips.",
  "metaDescription": "Keep your fresh colour looking good this summer with five easy hair care tips from Hair Pinns in Bangor. Shop Juuce gift packs and Wet Brushes.",
  "category": "Seasonal",
  "date": "8 December 2026",
  "publishedDate": "2026-12-08",
  "readTime": "4 min read",
  "image": "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-120.jpg?v=1747030506",
  "imageAlt": "Juuce hair care styling imagery",
  "author": "Jena Pinn",
  "content": {
    "introduction": "There’s nothing quite like walking out of the salon with fresh colour. But between Christmas parties, beach days and swimming pools, summer can be a little rough on your hair. You don’t need a bathroom full of products to look after it. Getting a few basics right makes all the difference.",
    "sections": [
      {
        "heading": "1. Start with the right shampoo and conditioner",
        "content": "If you've just had your hair coloured or foiled, choose products suited to your hair type and colour. If your hair feels dry, look for hydration. If it's been lightened and feels fragile, consider a repair range. The [Juuce Christmas Trio Packs](https://hairpinns.com/products/christmas-packs/) include shampoo, conditioner and a leave-in treatment. They're a simple way to get your routine sorted, from $69.95."
      },
      {
        "heading": "2. Rinse after a swim",
        "content": "Salt water and chlorine can leave hair feeling rough and tangled. Wet your hair with fresh water before swimming and rinse it afterwards when you can. Follow with conditioner through the mid-lengths and ends."
      },
      {
        "heading": "3. Be gentle with tangled hair",
        "content": "Wet hair can be more vulnerable to breakage, so don't rush through the knots. Start at the ends, work your way up and use a brush designed for detangling. The [Wet Brush range](https://hairpinns.com/collections/wet-brush-detanglers/) has everyday brushes, shower brushes and compact options for the kids and your holiday bag."
      },
      {
        "heading": "4. Protect your hair when styling",
        "content": "If you're blow-drying or using hot tools for Christmas events, apply a suitable heat protectant first. Use the lowest temperature that gets the result you want. On quieter days, give the hot tools a break."
      },
      {
        "heading": "5. Keep your holiday hair kit simple",
        "content": "A good shampoo and conditioner, leave-in care and a gentle brush are enough to get started. If you're looking for a complete gift or want to refresh your routine, the [Juuce Christmas Tote Pack](https://hairpinns.com/products/juuce-christmas-tote-pack-hydrate/) is $119.95 and includes six products in a black quilted tote."
      },
      {
        "heading": "My summer hair care checklist",
        "content": "",
        "bullets": [
          "Choose shampoo and conditioner for your colour and hair type.",
          "Rinse after the beach or pool.",
          "Detangle gently, from the ends upwards.",
          "Protect your hair before heat styling.",
          "Keep your routine simple."
        ]
      }
    ],
    "closing": "Shop Jena's [Christmas gifts and bundles](https://hairpinns.com/collections/haircare-bundles-gift-sets/).",
    "faqSection": [
      {
        "question": "Can I swim after colouring my hair?",
        "answer": "Follow your hairdresser's advice on when to wash or swim after your appointment. Rinse with fresh water before and after swimming where possible."
      },
      {
        "question": "What is the best hair care gift for someone with coloured hair?",
        "answer": "A trio matching their hair type is a useful choice. If you're unsure, ask your hairdresser or choose a detangling brush instead."
      },
      {
        "question": "Can I buy these products online?",
        "answer": "Yes. Hair Pinns ships Australia-wide, with free standard shipping on orders over $150. Check individual product pages and delivery estimates."
      }
    ]
  }
} as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
