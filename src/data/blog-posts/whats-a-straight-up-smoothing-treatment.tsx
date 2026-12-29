import { BlogPostTemplate } from "@/pages/BlogPost";
import beforePhoto from "@/assets/blog/straight-up-before-1200.webp";
import afterPhoto from "@/assets/blog/straight-up-after-1200.webp";
import qiqiOil from "@/assets/blog/qiqi-bare-repair-oil.webp";

const post = {
  slug: "whats-a-straight-up-smoothing-treatment",
  title: "What's a Straight Up Smoothing Treatment?",
  seoTitle: "Straight Up smoothing: cost and visit | Hair Pinns Bangor",
  excerpt: "Straight Up with QIQI simply grows out. Most clients redo it every 6 to 9 months. Teens from A$289, mid length A$339, long A$362. About 2 hours 20 minutes.",
  metaDescription: "Straight Up Smoothing at Hair Pinns in Bangor. It grows out, suits all hair types, and takes about 2 hours 20 minutes. Teens from A$289, mid length A$339, long A$362.",
  category: "Treatments",
  date: "September 02, 2025",
  publishedDate: "2025-09-02",
  updatedDate: "2026-12-10",
  readTime: "2 min read",
  image: afterPhoto,
  imageAlt: "The same long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy",
  imageCaption: "After Straight Up smoothing at Hair Pinns. The before photo is in the pair below. Both are the same hair, from behind.",
  author: "Jena Pinn",
  content: {
    introduction: "Straight Up Smoothing is a QIQI service at Hair Pinns in Bangor. It simply grows out, with no harsh regrowth line. Most clients have it redone every 6 to 9 months, and some go longer. It is fine on all hair types. On curly hair it can tame the frizz and keep the curl.",
    pullQuote: "It simply grows out, with no harsh regrowth line.",
    beforeAfter: {
      beforeImage: beforePhoto,
      afterImage: afterPhoto,
      beforeAlt: "Long brunette hair from behind before a Straight Up smoothing treatment at Hair Pinns, with frizz and wave visible",
      afterAlt: "The same long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy",
      beforeWidth: 1000,
      beforeHeight: 1333,
      afterWidth: 1000,
      afterHeight: 886,
      caption: "Before and after Straight Up smoothing at Hair Pinns. The hair is shown from behind.",
    },
    sections: [
      {
        heading: "Price and time",
        content: "Teens from A$289, mid length A$339, long A$362. The visit is about 2 hours 20 minutes.\n\nYou can read the [mid-length service page](/services/smoothing/mid-length-straight-up-smoothing), the [long or thick service](/services/smoothing/long-thick-straight-up-smoothing), or the [teen service](/services/smoothing/straight-up-smoothing-teens).",
      },
      {
        heading: "Hair types",
        content: "It is fine on all hair types. On curly hair it can tame the frizz and keep the curl. It is suitable for all ages, including kids.",
        bullets: [
          "Fine on all hair types",
          "On curly hair it can tame frizz and keep the curl",
          "It simply grows out, with no harsh regrowth line",
          "Suitable for all ages, including kids",
        ],
      },
      {
        heading: "What happens on the day",
        content: "The appointment includes a cleanse, the treatment, and a professional blow-dry and straighten. You leave with a take-home hair mask.",
        steps: [
          "We talk about the finish you want, then cleanse the hair.",
          "The QIQI formula is applied.",
          "Heat seals the treatment, then I blow-dry and straighten.",
        ],
        figure: {
          src: qiqiOil,
          alt: "QIQI Bare Repair Oil bottle",
          caption: "QIQI Bare Repair Oil from the salon shelf. Ask which products belong with your treatment.",
          width: 1200,
          height: 800,
        },
      },
      {
        heading: "How it wears",
        content: "It simply grows out. There is no harsh regrowth line. Most clients have it redone every 6 to 9 months, and some go longer.",
      },
      {
        heading: "Aftercare",
        content: "You leave with a take-home hair mask. The [shampoo after Straight Up guide](/blog/truth-about-shampoo-after-straight-up-treatment) covers what to use at home.",
        bullets: [
          "Use the take-home mask the way I show you on the day",
          "Ask which shampoo to use at home before you buy a new one",
          "Tell me about colour or bleach plans before you book",
        ],
      },
      {
        heading: "Colour and Straight Up",
        content: "Discuss your colour and bleach plans before booking. QIQI notes that artificial colour may shift. Timing must follow the exact treatment and colour-service instructions. I will not guess a waiting period here.\n\nIf colour is the main question, start with the [colour and blonde guides](/blog/topic/colour).",
      },
    ],
    faqSection: [
      {
        question: "How long will the result last?",
        answer: "It simply grows out, with no harsh regrowth line. Most clients have it redone every 6 to 9 months, and some go longer.",
      },
      {
        question: "Can I colour my hair around the appointment?",
        answer: "Discuss your colour and bleach plans before booking. QIQI notes that artificial colour may shift. Timing must follow the exact treatment and colour-service instructions.",
      },
      {
        question: "Is smoothing suitable for everyone?",
        answer: "Yes. It is fine on all hair types. On curly hair it can tame the frizz and keep the curl. It is suitable for all ages, including kids.",
      },
      {
        question: "Will my hair be completely straight?",
        answer: "On curly hair it can tame the frizz and keep the curl. Tell me the finish you want.",
      },
      {
        question: "When can I wash my hair?",
        answer: "Ask for the instructions that apply to the exact treatment. The [aftercare guide](/blog/truth-about-shampoo-after-straight-up-treatment) covers shampoo.",
      },
    ],
  },
  cta: {
    type: "call-jena",
    servicePath: "/services/smoothing/mid-length-straight-up-smoothing",
    customText: "Ready to book Straight Up with Jena?",
  },
} as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
