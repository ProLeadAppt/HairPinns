import { BlogPostTemplate } from "@/pages/BlogPost";

const post = {
    slug: "5-ways-infrared-sauna-boosts-hair-skin-glow",
    title: "A hair visit at Hair Pinns",
    seoTitle: "Hair Visits at Hair Pinns | Hair Pinns",
    excerpt: "A visit with Jena is a hair appointment: cut, colour, foils, or smoothing.",
    category: "Salon",
    date: "August 12, 2025",
    readTime: "2 min read",
    image: "/blog-images/salon-interior-1200.webp",
    imageAlt: "The Hair Pinns salon in Bangor, with chairs, basins and the product wall",
    author: "Jena Pinn",
    content: {
      introduction: "Jena does not claim that a sauna boosts hair, skin, or glow.",
      sections: [
        {
          heading: "What a visit is",
          content: "You book a time, sit in the chair, and Jena does your hair. That can be a cut, colour, foils, or a smoothing treatment. Bring the questions you have about your hair."
        },
        {
          heading: "What a visit is not",
          content: "A visit with Jena is a hair appointment in the chair."
        }
      ],
      faqSection: [
        {
          question: "Can I book a sauna at Hair Pinns?",
          answer: "See the services menu for current booking options.",
        },
        {
          question: "Does the sauna help hair growth?",
          answer: "Hair Pinns does not claim that a sauna helps hair grow.",
        }
      ],
    },
    cta: {
      type: "call-jena",
      customText: "Book a hair appointment with Jena"
    }
  } as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
