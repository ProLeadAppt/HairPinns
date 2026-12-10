import { BlogPostTemplate } from "@/pages/BlogPost";
import qiqiOil from "@/assets/blog/qiqi-bare-repair-oil.webp";
import juuceShelf from "@/assets/images/Juuce-038.webp";

const post = {
  slug: "whats-a-straight-up-smoothing-treatment",
  title: "What's a Straight Up Smoothing Treatment?",
  seoTitle: "Straight Up smoothing: cost and visit | Hair Pinns Bangor",
  excerpt: "A QIQI smoothing service at Hair Pinns in Bangor. Jena checks your hair first, then talks through the finish, the time and the price.",
  metaDescription: "Straight Up Smoothing at Hair Pinns in Bangor. See the prices, the 2 hour 20 minute visit, and what Jena checks before you book.",
  category: "Treatments",
  date: "September 02, 2025",
  publishedDate: "2025-09-02",
  updatedDate: "2026-12-10",
  readTime: "5 min read",
  image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-050.jpg?v=1744178399",
  imageAlt: "Juuce Botanic Oil Serum bottle on a plinth. This is a finishing product, not the smoothing treatment.",
  imageCaption: "A finishing serum from the salon shelf. A photo of the smoothing result will be added when Jena confirms which pictures we can use.",
  author: "Jena Pinn",
  content: {
    introduction: "Straight Up Smoothing is a salon service at Hair Pinns in Bangor. I use a QIQI smoothing system. We start with a consultation about your hair history and the finish you want. I check whether it suits your hair before anything is applied.",
    sections: [
      {
        heading: "What it is",
        content: "It is a professional smoothing service, not a shampoo and blow-dry. The appointment includes a deep cleansing wash, the treatment application, finishing to suit the treatment, a professional blow-dry and straighten, and a take-home hair mask.\n\nAsk me which QIQI product I would use on your hair. I will not guess that from a message alone.\n\nYou can read the [mid-length service page](/services/smoothing/mid-length-straight-up-smoothing), the [long or thick service](/services/smoothing/long-thick-straight-up-smoothing), or the [teen service](/services/smoothing/straight-up-smoothing-teens).",
      },
      {
        heading: "Who it suits, and who it does not",
        content: "It can be a useful conversation if you want to talk about frizz or the time you spend styling. It is only booked after I have looked at your hair history and the finish you want.\n\nThere is no blanket promise that it suits everyone. QIQI advises against treating excessively damaged hair that cannot tolerate the process. Tell me about previous chemical services before we book.\n\nFor teens, contact me first. QIQI says its ProCtrl products must not be used on anyone under 16.",
        bullets: [
          "Mid-length, long or thick, and teen appointments are listed separately",
          "Colour history and current condition are part of the consult",
          "Some QIQI services can permanently alter the treated hair",
          "Under 16s are not booked for QIQI ProCtrl",
        ],
      },
      {
        heading: "What happens on the day",
        content: "The mid-length appointment has three steps. Long, thick and teen visits follow the same idea, with the time and checks that suit that service.",
        steps: [
          "Consultation and cleanse. We talk about your hair goals, then cleanse the hair to prep for the treatment.",
          "Treatment application. The selected formula is applied according to its professional instructions after suitability is assessed.",
          "Seal and style. Heat is used to seal the treatment, followed by a professional blow-dry and straighten.",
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
        heading: "How long it lasts",
        content: "How long it lasts depends on your hair and the service. I will tell you what to expect at your consult. Some QIQI services can permanently alter the treated hair, so we also talk about how regrowth will be managed.\n\nI am not putting a month count on this page until I have checked the wording with the live service menu.",
        figure: {
          placeholder: true,
          alt: "Space for a Straight Up smoothing result photo",
          caption: "This spot is waiting for a result photo Jena is happy to publish.",
        },
      },
      {
        heading: "Aftercare",
        content: "You leave with a take-home hair mask. The rest of the routine depends on the exact product used. The [shampoo after Straight Up guide](/blog/truth-about-shampoo-after-straight-up-treatment) walks through the questions to ask.",
        bullets: [
          "Use the take-home mask the way I show you on the day",
          "Follow the instructions for the exact product, and do not assume a three day no-wash rule",
          "Ask which shampoo to use at home before you buy a new one",
          "Tell me about colour or bleach plans before you book",
          "Message me if the aftercare note is unclear before you wash",
        ],
      },
      {
        heading: "Colour and Straight Up",
        content: "Discuss your colour and bleach plans before booking. QIQI notes that artificial colour may shift. Timing must follow the exact treatment and colour-service instructions. I will not guess a waiting period here.\n\nIf colour is the main question, start with the [colour and blonde guides](/blog/topic/colour).",
        figure: {
          src: juuceShelf,
          alt: "Juuce bottles lined up on a shelf",
          caption: "Juuce from the Hair Pinns shelf. Home care is chosen after the treatment, not before.",
          width: 1200,
          height: 800,
        },
      },
    ],
    faqSection: [
      {
        question: "How long will the result last?",
        answer: "That depends on the exact service and starting hair condition. Some QIQI services can permanently alter the treated hair. Ask what result to expect and how regrowth will be managed.",
      },
      {
        question: "Can I colour my hair around the appointment?",
        answer: "Discuss your colour and bleach plans before booking. QIQI notes that artificial colour may shift. Timing must follow the exact treatment and colour-service instructions.",
      },
      {
        question: "Is smoothing suitable for everyone?",
        answer: "No blanket suitability promise is appropriate. QIQI advises against treating excessively damaged hair that cannot tolerate the process. Tell Jena about previous chemical services and any concerns before treatment.",
      },
      {
        question: "Will my hair be completely straight?",
        answer: "Discuss the finish you want before treatment. Do not assume every smoothing appointment preserves your natural curl or that a changed curl pattern will wash out.",
      },
      {
        question: "When can I wash my hair?",
        answer: "Ask for the instructions that apply to the exact treatment. Do not rely on a generic three-day waiting rule. The [aftercare guide](/blog/truth-about-shampoo-after-straight-up-treatment) covers the questions to ask about shampoo.",
      },
    ],
  },
  cta: {
    type: "call-jena",
    servicePath: "/services/smoothing/mid-length-straight-up-smoothing",
    customText: "Ready to talk through Straight Up with Jena?",
  },
} as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
