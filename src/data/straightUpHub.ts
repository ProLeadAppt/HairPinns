export const STRAIGHT_UP_HUB_PATH = "/straight-up-smoothing";
export const STRAIGHT_UP_HUB_URL = "https://hairpinns.com/straight-up-smoothing/";

export const straightUpHubSummary =
  "Straight Up is Jena Pinn's QIQI smoothing service at Hair Pinns in Bangor, Sutherland Shire. It grows out cleanly with no harsh regrowth line. Teens from A$289, mid length A$339, long A$362. The visit is about 2 hours 20 minutes. Book on Fresha, then keep the finish with QIQI home care from the salon shelf.";

export const straightUpPricingTiers = [
  {
    name: "Teens",
    price: "from A$289",
    href: "/services/smoothing/straight-up-smoothing-teens",
    detail: "Suitable for all ages, including kids. About 2 hours 20 minutes.",
  },
  {
    name: "Mid Length",
    price: "A$339",
    href: "/services/smoothing/mid-length-straight-up-smoothing",
    detail: "For mid length hair. About 2 hours 20 minutes.",
  },
  {
    name: "Long",
    price: "A$362",
    href: "/services/smoothing/long-thick-straight-up-smoothing",
    detail: "For long or thick hair. About 2 hours 20 minutes.",
  },
] as const;

export const straightUpChairSteps = [
  {
    title: "Talk through the finish",
    body: "Jena asks about your hair history, colour plans, and the finish you want before the cleanse.",
  },
  {
    title: "Cleanse and apply QIQI",
    body: "The hair is washed, then the QIQI formula is applied in sections so the treatment can sit evenly.",
  },
  {
    title: "Seal, blow dry, and straighten",
    body: "Heat seals the treatment. Jena finishes with a professional blow dry and straighten so you can see the result before you leave.",
  },
  {
    title: "Take home a mask and aftercare notes",
    body: "You leave with a take home hair mask and clear notes on washing, tying hair up, and which products belong with your treatment.",
  },
] as const;

export const straightUpAftercareTips = [
  "Use the take home mask the way Jena shows you on the day.",
  "Ask which shampoo to use at home before you buy a new one.",
  "Tell Jena about colour or bleach plans before you book.",
  "Most clients have Straight Up redone every 6 to 9 months, and some go longer.",
] as const;

export const straightUpHomeCare = [
  {
    name: "QIQI Shampoo",
    href: "/products/qiqi-shampoo",
    reason: "A wash step Jena can match to your Straight Up aftercare.",
  },
  {
    name: "QIQI Conditioner",
    href: "/products/qiqi-conditioner",
    reason: "Pairs with the QIQI wash for day to day softness.",
  },
  {
    name: "QIQI Masque",
    href: "/products/qiqi-masque",
    reason: "A weekly treatment mask for hair that has had Straight Up.",
  },
  {
    name: "QIQI Bare Repair Oil",
    href: "/products/qiqi-bare-repair-oil",
    reason: "A finishing oil from the salon shelf. Ask how it fits your routine.",
  },
] as const;

export const straightUpHubFaqs = [
  {
    question: "What is Straight Up QIQI Smoothing at Hair Pinns?",
    answer:
      "Straight Up is the QIQI smoothing service at Hair Pinns in Bangor, Sutherland Shire. Jena applies it in the salon. It grows out cleanly with no harsh regrowth line, and the visit is about 2 hours 20 minutes.",
  },
  {
    question: "How much does Straight Up cost?",
    answer:
      "Teens from A$289, mid length A$339, and long A$362. Confirm the current Fresha menu before you book, because the listing you choose depends on length and density.",
  },
  {
    question: "How long does Straight Up last?",
    answer:
      "It grows out cleanly with no harsh regrowth line. Most clients have it redone every 6 to 9 months, and some go longer.",
  },
  {
    question: "Is Straight Up suitable for curly hair?",
    answer:
      "Yes. It is fine on all hair types. On curly hair it can tame the frizz and keep the curl. Tell Jena the finish you want before the appointment.",
  },
  {
    question: "Can I colour my hair around Straight Up?",
    answer:
      "Discuss colour and bleach plans before booking. QIQI notes that artificial colour may shift. Timing must follow the exact treatment and colour service instructions.",
  },
  {
    question: "Where can I book Straight Up?",
    answer:
      "Book on Fresha from this page, or open the mid length, long, or teen service pages for the matching appointment. Hair Pinns is appointment only in Bangor.",
  },
] as const;
