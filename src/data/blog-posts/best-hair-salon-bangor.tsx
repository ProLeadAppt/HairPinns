import { BUSINESS_NAP } from "@/config/businessConfig";
import { BlogPostTemplate } from "@/pages/BlogPost";

const post = {
  slug: "best-hair-salon-bangor",
  title: "What to Check Before You Book in Bangor",
  seoTitle: "Before You Book in Bangor | Hair Pinns",
  metaDescription: "A practical guide to Hair Pinns at " + BUSINESS_NAP.address.street + ", Bangor, covering colour, smoothing, cuts, salon hours and how to book online with Jena.",
  excerpt: "A practical introduction to Hair Pinns in Bangor, including its location, current service focus, and how to check live availability before booking.",
  category: "Local",
  date: "April 19, 2026",
  readTime: "4 min read",
  image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-119.jpg?v=1747030697",
  author: "Jena Pinn",
  content: {
    introduction: "The page for the salon itself is the [hairdresser in Bangor](/areas/bangor-2234) guide. It has the address, hours and how to book. This article is only the checklist before you choose a service. Hair Pinns is Jena Pinn's one-on-one studio at " + BUSINESS_NAP.address.street + ".",
    sections: [
      {
        heading: "A Bangor Salon Since 2009",
        content: "Hair Pinns has operated in Bangor since 2009. Jena Pinn is the founder and stylist behind the salon. The location serves Bangor and nearby Sutherland Shire suburbs."
      },
      {
        heading: "Current Service Focus",
        content: "The current service menu includes colour and foils, smoothing treatments, cuts, and styling. Service names, prices, durations, and available times can change, so use the [booking page](/booking) to check the live Fresha menu rather than relying on an old article or screenshot."
      },
      {
        heading: "Before Your First Booking",
        content: "Choose the service that most closely matches what you need and review the details in Fresha before confirming. For colour corrections, major changes, or uncertainty about which service to select, call Hair Pinns on " + BUSINESS_NAP.phone.display + " before booking."
      },
      {
        heading: "Address and Contact",
        content: "Hair Pinns is at " + BUSINESS_NAP.address.street + ", Bangor NSW 2234. Street parking is at the studio. Tuesday is 9am to 5pm, Wednesday is 4pm to 9pm, Thursday is 9am to 9pm, Friday is 9am to 5pm, and Saturday is 8am to 2pm. Sunday and Monday are closed. The [Bangor area page](/areas/bangor-2234) repeats the visit notes. You can view live availability online or call " + BUSINESS_NAP.phone.display + " for help with service selection."
      }
    ],
    quickAnswer: {
      question: "Is there a hair salon in Bangor?",
      answer: "Yes. Hair Pinns is at " + BUSINESS_NAP.address.street + ", Bangor NSW 2234. The salon has operated since 2009 and offers colour, foils, smoothing treatments, cuts, and styling."
    },
    keyTakeaways: [
      "Hair Pinns is at " + BUSINESS_NAP.address.street + " in Bangor",
      "The salon has operated since 2009",
      "Jena Pinn is the founder and stylist",
      "Current prices, durations, and availability are shown in Fresha",
      "Call " + BUSINESS_NAP.phone.display + " if you need help choosing a service"
    ],
    faqSection: [
      {
        question: "Where is Hair Pinns in Bangor?",
        answer: "Hair Pinns is at " + BUSINESS_NAP.address.street + ", Bangor NSW 2234."
      },
      {
        question: "What services are currently available?",
        answer: "The service menu includes colour and foils, smoothing treatments, cuts, and styling. Check Fresha through the Hair Pinns booking page for the current menu."
      },
      {
        question: "How do I see current prices and appointment times?",
        answer: "Open the Hair Pinns booking page to view the live Fresha menu, including the service details and times currently available."
      },
      {
        question: "What if I am unsure which service to book?",
        answer: "Call Hair Pinns on " + BUSINESS_NAP.phone.display + " before confirming so Jena can help you choose the closest service."
      }
    ]
  },
  cta: {
    type: "booking",
    customText: "View current appointments"
  }
} as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
