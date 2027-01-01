import { BlogPostTemplate } from "@/pages/BlogPost";

const post = {
    slug: "how-much-full-head-foils-cost-sydney",
    title: "How Much Does a Full Head of Foils Cost in Sydney?",
    seoTitle: "How Much Do Full Head Foils Cost in Sydney? | Hair Pinns",
    metaDescription: "What affects full head foils pricing in Sydney? Compare inclusions, toner and hair length, and check the current Hair Pinns Bangor booking menu.",
    excerpt: "What affects the cost of full head foils in Sydney, what to ask about toner and hair length, and where to check current Hair Pinns pricing.",
    category: "Colour",
    date: "April 19, 2026",
    updatedDate: "2026-12-05",
    readTime: "5 min read",
    image: "/blog-images/foils-1200.webp",
  imageAlt: "Long blonde hair from behind after a foils package at Hair Pinns",
    author: "Jena Pinn",
    content: {
      introduction: "The cost of a full head of foils varies with hair length, density, starting colour and what the booking includes. At Hair Pinns in Bangor, the [full head foils package](/services/foil-packages/full-head-foils-package/) includes foils, a cut and blow-dry; toner is not included. Check the [current booking menu](/booking/) and discuss your hair with Jena before confirming an appointment.",
      sections: [
        { heading: "What affects the cost of full head foils?", content: "Longer or thicker hair may need more product and time. Previous colour and the result you want also affect the work involved. A quote for one person might not apply to another, so compare the same service and inclusions rather than the headline amount." },
        { heading: "What is included in the Hair Pinns package?", content: "The published [full head foils package](/services/foil-packages/full-head-foils-package/) lists foil highlights, consultation, cut, blow-dry and aftercare advice. Toner is separate. Check the booking menu and ask Jena what your appointment requires." },
        { heading: "Questions to ask before booking", content: "Ask whether toner, a cut and blow-dry are included; whether your length or thickness changes the estimate; and whether your starting colour and desired result require more than one appointment. Ask for the total estimate before starting." },
        { heading: "How to check current foils pricing in Bangor", content: "Visit the [booking page](/booking/) for current options, or [contact Jena](/contact/) if it is not clear which package suits you. If you are travelling from Menai or elsewhere in the Shire, see the [area directory](/areas/) for visit details." }
      ],
      quickAnswer: {
        question: "How much does a full head of foils cost in Sydney?",
        answer: "There is no single price for every head of hair. At Hair Pinns, the full head foils package includes a cut and blow-dry but excludes toner, and pricing may depend on hair length. Check the current booking menu and confirm the total with Jena before booking."
      },
      keyTakeaways: ["Compare package inclusions, not just price", "Hair length, density and prior colour can change the estimate", "Hair Pinns full head foils include a cut and blow-dry; toner is separate", "Check current booking options before confirming"],
      faqSection: [
        { question: "Is toner included with full head foils at Hair Pinns?", answer: "No. The published package lists toner separately. Ask Jena whether toner is needed for your result and confirm the total estimate." },
        { question: "How long do full head foils take?", answer: "Appointment length depends on your hair and what is booked. Check the current booking menu and discuss extra services with Jena." },
        { question: "Can I go from dark to blonde with full head foils?", answer: "It depends on your starting colour and hair condition. Some changes require more than one appointment; discuss a realistic plan with Jena before booking." }
      ],
    },
    cta: {
      type: "service",
      servicePath: "/services/foil-packages/full-head-foils-package",
      customText: "See full head foils package pricing"
    }
  } as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
