import { BUSINESS_HOURS_DISPLAY, BUSINESS_NAP } from "@/config/businessConfig";

export type HomeFaq = {
  question: string;
  answer: string;
};

/** Homepage FAQs. Visible copy and FAQPage schema must share this source. */
export const homeFaqs: HomeFaq[] = [
  {
    question: "Where is Hair Pinns?",
    answer: `Hair Pinns is Jena Pinn's one-on-one hair salon at ${BUSINESS_NAP.address.full}, in Sydney's Sutherland Shire.`,
  },
  {
    question: "How do I book a salon appointment?",
    answer: `Book online through Fresha, or call or text Jena on ${BUSINESS_NAP.phone.display}.`,
  },
  {
    question: "Can I buy hair care without visiting the salon?",
    answer: "Yes. The Hair Pinns online store ships professional hair care Australia-wide.",
  },
  {
    question: "What are the salon opening hours?",
    answer: BUSINESS_HOURS_DISPLAY.join("; "),
  },
  {
    question: "How can I contact Hair Pinns?",
    answer: `Call or text Jena on ${BUSINESS_NAP.phone.display}, or use the contact page on this site.`,
  },
];
