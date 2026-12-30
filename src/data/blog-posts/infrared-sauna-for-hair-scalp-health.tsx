import { BlogPostTemplate } from "@/pages/BlogPost";

const post = {
    slug: "infrared-sauna-for-hair-scalp-health",
    title: "Scalp care is done in the chair",
    seoTitle: "Scalp Care in the Chair | Hair Pinns",
    excerpt: "Build-up, itch, and dryness are handled in the chair with Jena.",
    category: "Salon",
    date: "April 20, 2025",
    readTime: "2 min read",
    image: "/blog-images/salon-interior-1200.webp",
    imageAlt: "The Hair Pinns salon in Bangor, with chairs, basins and the product wall",
    author: "Jena Pinn",
    content: {
      introduction: "Jena does not claim that infrared heat strengthens hair, clears toxins, or stops shedding.",
      sections: [
        {
          heading: "What actually helps a scalp",
          content: "If your scalp is itchy, flaky, or heavy with product, book a scalp detox or a gentle wash and blow-dry. Jena looks at the scalp in the chair and chooses the cleanse from there."
        },
        {
          heading: "Scalp treatments",
          content: "A mask or treatment stays a hair service."
        }
      ],
      faqSection: [
        {
          question: "Does Hair Pinns treat the scalp with a sauna?",
          answer: "Scalp care is done in the chair.",
        },
        {
          question: "Will a sauna make my hair grow faster?",
          answer: "Hair Pinns does not claim that. See a doctor if you are worried about hair loss.",
        }
      ],
    },
    cta: {
      type: "call-jena",
      customText: "Book a scalp or hair appointment"
    }
  } as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
