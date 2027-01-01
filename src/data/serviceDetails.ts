// Service detail data for dedicated service pages
// Each service gets rich content for SEO and conversion

export const SERVICE_PRICE_PROOF_ID = "service-menu-live-source" as const;

export interface ServiceDetailData {
  slug: string;
  title: string;
  tagline: string;
  /** 1–2 sentence featured-snippet-style answer for Answer Optimization (AO) */
  quickAnswer?: string;
  duration?: string;
  price: string;
  description: string;
  metaDescription: string;
  whatsIncluded: string[];
  whoItsFor: string[];
  process: { step: string; description: string }[];
  benefits: string[];
  faqs: { question: string; answer: string }[];
  relatedServices: string[];
  /**
   * Take-it-home product recommendations specific to this service.
   * Renders as a "Continue the result at home" module on the service page.
   * Jena's actual pick-list per service. Drives cross-sell from booked
   * clients to product orders.
   */
  homeCareBundles?: {
    title: string;
    intro?: string;
    products: Array<{
      name: string;
      link: string;
      reason: string;
    }>;
  };
}

export interface ServiceCategoryData {
  slug: string;
  title: string;
  /** Proof record used to verify the category's copied Fresha service prices. */
  priceProofId: typeof SERVICE_PRICE_PROOF_ID;
  services: ServiceDetailData[];
}

export const serviceDetailData: ServiceCategoryData[] = [
  {
    slug: "smoothing",
    title: "Straight Up Smoothing Treatments",
    priceProofId: SERVICE_PRICE_PROOF_ID,
    services: [
      {
        slug: "mid-length-straight-up-smoothing",
        title: "Mid-Length Straight Up Smoothing Treatment",
        tagline: "Discuss a smoother finish for mid-length hair",
        quickAnswer: "Straight Up with QIQI simply grows out. Most clients have it redone every 6 to 9 months, and some go longer. It is fine on all hair types, and on curly hair it can tame the frizz and keep the curl. Mid length is A$339 and the visit is 2h 20min.",
        duration: "2h 20min",
        price: "A$ 339",
        description: "Looking for easier styling or less frizz? Straight Up is fine on all hair types. On curly hair it can tame the frizz and keep the curl. Talk through the finish you want with Jena, including colour plans, before you book.",
        metaDescription: "Mid-length Straight Up Smoothing in Bangor. Discuss your hair history, desired finish and aftercare with Jena before booking at Hair Pinns.",
        whatsIncluded: [
          "Deep cleansing hair wash",
          "Professional treatment application",
          "Finishing to suit the selected treatment",
          "Professional blow-dry and straighten",
          "Take-home hair mask to prolong results"
        ],
        whoItsFor: [
          "Clients with mid-length hair considering texture control",
          "Clients who want to discuss frizz and styling goals",
          "All hair types, including curly hair when you want to tame frizz and keep the curl"
        ],
        process: [
          {
            step: "Consultation & Cleanse",
            description: "We discuss your hair goals and thoroughly cleanse your hair to prep for the treatment."
          },
          {
            step: "Treatment Application",
            description: "The selected formula is applied according to its professional instructions."
          },
          {
            step: "Seal & Style",
            description: "Heat is used to seal the treatment, followed by a professional blow-dry and straighten."
          }
        ],
        benefits: [
          "A consultation about your preferred finish",
          "A treatment plan based on your hair history",
          "Professional application and styling",
          "Aftercare advice for the selected treatment"
        ],
        faqs: [
          {
            question: "How long will the result last?",
            answer: "It simply grows out, with no harsh regrowth line. Most clients have it redone every 6 to 9 months, and some go longer."
          },
          {
            question: "Can I colour my hair around the appointment?",
            answer: "Discuss your colour and bleach plans before booking. QIQI notes that artificial colour may shift. Timing must follow the exact treatment and colour-service instructions."
          },
          {
            question: "Is smoothing suitable for everyone?",
            answer: "Yes. It is fine on all hair types. On curly hair it can tame the frizz and keep the curl."
          },
          {
            question: "Will my hair be completely straight?",
            answer: "On curly hair it can tame the frizz and keep the curl. Tell Jena the finish you want before the appointment."
          }
        ],
        relatedServices: [
          "long-thick-straight-up-smoothing",
          "straight-up-smoothing-teens",
          "superior-conditioning-treatment"
        ],
        homeCareBundles: {
          title: "Plan your aftercare with Jena",
          intro: "Choose home care for your hair and the treatment actually used. Confirm the routine before adding products to your order.",
          products: [
            {
              name: "QIQI Bare Repair Oil",
              link: "https://hairpinns.com/products/qiqi-bare-repair-oil",
              reason: "Check the product directions and ask how it fits your finishing routine."
            },
            {
              name: "Juuce Botanic Oil Serum",
              link: "https://hairpinns.com/products/juuce-botanic-oil-serum",
              reason: "Check the product directions and ask how it fits your finishing routine."
            },
            {
              name: "Pure Sacred Mask",
              link: "https://hairpinns.com/products/pure-sacred-mask-hydrating-hair-treatment",
              reason: "Ask whether this conditioning treatment suits your current routine."
            },
            {
              name: "Juuce Heat Shield",
              link: "https://hairpinns.com/products/juuce-heat-shield",
              reason: "Follow the directions for heat styling and the tools you use."
            }
          ]
        }
      },
      {
        slug: "long-thick-straight-up-smoothing",
        title: "Long/Thick Straight Up Smoothing Treatment",
        tagline: "Discuss texture control for long or thick hair",
        quickAnswer: "Long or thick Straight Up is A$362 and takes 2h 20min. It simply grows out. Most clients redo it every 6 to 9 months, and some go longer. It is fine on all hair types.",
        duration: "2h 20min",
        price: "A$ 362",
        description: "This appointment is for long or thick hair. Straight Up is fine on all hair types, and on curly hair it can tame the frizz and keep the curl. It simply grows out. Bring your colour history so Jena can talk through timing before the service.",
        metaDescription: "Long or thick Straight Up Smoothing in Bangor. A$362, 2h 20min. It grows out, and it is fine on all hair types.",
        whatsIncluded: [
          "Extended treatment time for thorough coverage",
          "Selected professional treatment formula",
          "Professional heat sealing process",
          "Luxury blow-dry and styling",
          "Premium take-home hair mask",
          "Aftercare guidance for best results"
        ],
        whoItsFor: [
          "Anyone with long hair (past shoulders)",
          "Those with thick, dense hair texture",
          "People with extremely frizzy or coarse hair",
          "Clients wanting maximum smoothing results"
        ],
        process: [
          {
            step: "Deep Cleanse",
            description: "A thorough cleansing removes all buildup, preparing your hair to absorb the treatment."
          },
          {
            step: "Strategic Application",
            description: "The treatment is applied in small sections to ensure every strand is covered, especially important for thick hair."
          },
          {
            step: "Heat Sealing & Styling",
            description: "Professional straightening seals in the treatment, followed by a beautiful blow-dry to show off the results."
          }
        ],
        benefits: [
          "A plan that accounts for length and density",
          "Professional sectioning and application",
          "A discussion of the finish you want",
          "Aftercare and maintenance guidance"
        ],
        faqs: [
          {
            question: "Why is this treatment priced differently than mid-length?",
            answer: "Long or thick hair requires more product, more time, and more expertise to ensure every strand is properly treated. The price reflects the additional resources needed for beautiful results."
          },
          {
            question: "My hair is both long AND thick. Is this the right treatment?",
            answer: "Yes, if the hair is long or thick. Straight Up is fine on all hair types. On curly hair it can tame the frizz and keep the curl. Long hair is A$362 and the visit is 2h 20min."
          },
          {
            question: "Can I still tie my hair up after the treatment?",
            answer: "Follow the aftercare instructions for the exact formula and service used. Confirm washing, tying up and styling guidance before leaving the appointment."
          }
        ],
        relatedServices: [
          "mid-length-straight-up-smoothing",
          "long-hair-colour-package",
          "superior-conditioning-treatment"
        ],
        homeCareBundles: {
          title: "Home care for long or thick hair",
          intro: "Ask which products and amounts suit your hair and the treatment used. Buying a bundle does not guarantee a particular result or lifespan.",
          products: [
            {
              name: "QIQI Bare Repair Oil",
              link: "https://hairpinns.com/products/qiqi-bare-repair-oil",
              reason: "Check the product directions and ask how it fits your finishing routine."
            },
            {
              name: "Juuce Super Soft Hydration Moisture Mask",
              link: "https://hairpinns.com/products/juuce-super-soft-hydration-moisture-mask",
              reason: "Ask whether this conditioning treatment suits your current routine."
            },
            {
              name: "Juuce Botanic Oil Serum",
              link: "https://hairpinns.com/products/juuce-botanic-oil-serum",
              reason: "Check the product directions and ask how it fits your finishing routine."
            },
            {
              name: "Juuce Heat Shield",
              link: "https://hairpinns.com/products/juuce-heat-shield",
              reason: "Follow the directions for heat styling and the tools you use."
            }
          ]
        }
      },
      {
        slug: "straight-up-smoothing-teens",
        title: "Straight Up Smoothing for Teens",
        tagline: "A$289. Suitable for all ages, including kids.",
        quickAnswer: "This listing is A$289 and takes 2h 20min. Straight Up is suitable for all ages, including kids, and it is fine on all hair types.",
        duration: "2h 20min",
        price: "A$ 289",
        description: "This listing is A$289 and takes 2h 20min. Straight Up is suitable for all ages, including kids. It is fine on all hair types, and on curly hair it can tame the frizz and keep the curl.",
        metaDescription: "Straight Up Smoothing A$289 in Bangor. Suitable for all ages, including kids. 2h 20min at Hair Pinns.",
        whatsIncluded: [
          "A consultation before treatment",
          "The treatment, applied to the finish you want",
          "Heat-activated sealing process",
          "Professional styling",
          "Take-home maintenance mask",
          "Tips for easy at-home care"
        ],
        whoItsFor: [
          "All ages, including kids",
          "All hair types",
          "Families wanting to discuss styling options before booking"
        ],
        process: [
          {
            step: "Friendly Consultation",
            description: "We talk about the finish you want and any previous treatments before we start."
          },
          {
            step: "Treatment Time",
            description: "The selected formula is applied according to its instructions."
          },
          {
            step: "Style & Go",
            description: "We finish with a beautiful blow-dry so you can see your smooth, gorgeous results immediately."
          }
        ],
        benefits: [
          "An individual consultation before treatment",
          "Suitable for all ages, including kids",
          "A discussion of styling goals",
          "Product-specific aftercare guidance"
        ],
        faqs: [
          {
            question: "Is this treatment suitable for every teenager?",
            answer: "Yes. Straight Up is suitable for all ages, including kids. It is fine on all hair types. The price is A$289 and the visit is 2h 20min."
          },
          {
            question: "Can you guarantee it will not damage hair?",
            answer: "Jena has not published a damage guarantee. The treatment is fine on all hair types, and it is suitable for all ages, including kids."
          },
          {
            question: "When should we book before a formal?",
            answer: "Discuss the event date and desired hairstyle with Jena before choosing an appointment. Confirm any treatment, colour and styling schedule together."
          },
          {
            question: "When can I wash, swim or play sports?",
            answer: "Ask for the instructions that apply to the exact treatment. Do not rely on a generic three-day waiting rule."
          }
        ],
        relatedServices: [
          "high-school-formal-hairstyle",
          "mid-length-wash-cut-blowdry",
          "superior-conditioning-treatment"
        ],
        homeCareBundles: {
          title: "Discuss a simple home-care routine",
          intro: "Choose products only after the treatment and aftercare requirements are confirmed. For everyday moisture after a service, read [when to use a leave-in conditioner](/blog/when-do-i-use-a-leave-in-conditioner).",
          products: [
            {
              name: "QIQI Bare Repair Oil",
              link: "https://hairpinns.com/products/qiqi-bare-repair-oil",
              reason: "Check the product directions and ask how it fits your finishing routine."
            },
            {
              name: "Juuce Botanic Oil Serum",
              link: "https://hairpinns.com/products/juuce-botanic-oil-serum",
              reason: "Check the product directions and ask how it fits your finishing routine."
            },
            {
              name: "Wet Brush Original Detangler",
              link: "https://hairpinns.com/products/wet-brush-original-detangler",
              reason: "A detangling option; use gentle technique and follow the brush instructions."
            },
            {
              name: "Pure hair care",
              link: "https://hairpinns.com/collections/pure-certified-organic-hair-care",
              reason: "Browse the current Pure range for leave-in care suited to your hair and routine."
            }
          ]
        }
      }
    ]
  },
  {
    slug: "foil-packages",
    title: "Foil Packages",
    priceProofId: SERVICE_PRICE_PROOF_ID,
    services: [
      {
        slug: "full-head-foils-package",
        title: "Full Head of Foils Package",
        tagline: "Complete blonde transformation with cut & style",
        quickAnswer: "The Full Head of Foils package includes a full head of foil highlights, precision cut, and professional blow-dry for a complete blonde transformation. Typically takes 2h 45min and is ideal for dramatic lightening or all-over dimension.",
        duration: "2h 45min",
        price: "from A$ 285",
        description: "A full head of foils, precision cut and professional blow-dry in one appointment. Short hair A$285, mid-length A$290, long hair A$300. Jena will talk through the tone, brightness and maintenance before starting so the result suits your hair and routine. Toner is not included. Pricing may vary with hair length. Prices vary with hair length. Jena will confirm your final price.",
        metaDescription: "Full head foils package Bangor. Blonde highlights with cut and blow-dry, from A$285. Expert colour by Jena at Hair Pinns NSW.",
        whatsIncluded: [
          "Full head of foil highlights",
          "Custom colour consultation",
          "Precision style cut",
          "Professional blow-dry and styling",
          "Aftercare advice and product recommendations"
        ],
        whoItsFor: [
          "Anyone wanting a dramatic blonde transformation",
          "Those seeking all-over dimension and brightness",
          "Clients who want a complete salon experience",
          "People looking to go significantly lighter"
        ],
        process: [
          {
            step: "Colour Consultation",
            description: "We discuss your desired blonde shade and create a custom plan for your hair."
          },
          {
            step: "Foiling & Processing",
            description: "Carefully placed foils throughout your entire head create beautiful dimensional colour."
          },
          {
            step: "Cut & Style",
            description: "After colour, we cut your hair to perfection and style you to leave looking amazing. Toner is not included."
          }
        ],
        benefits: [
          "Complete hair transformation in one visit",
          "Dimensional colour that looks natural",
          "Expertly placed highlights frame your face",
          "All-inclusive package saves time",
          "Professional colour-safe products used",
          "Leave with freshly cut and styled hair"
        ],
        faqs: [
          {
            question: "How often should I get a full head of foils?",
            answer: "Typically every 8-12 weeks depending on your natural colour and how fast your hair grows. Blondes usually need more frequent maintenance."
          },
          {
            question: "Will my hair be damaged?",
            answer: "With proper care and Jena's expert technique, damage is minimal. We use quality products and recommend a deep conditioning treatment to keep hair healthy."
          },
          {
            question: "Can I go from dark to blonde in one session?",
            answer: "It depends on your starting colour. Sometimes dramatic lightening needs multiple sessions to maintain hair health. We'll create a realistic plan during consultation."
          }
        ],
        relatedServices: [
          "half-head-foils-cut-blowdry",
          "long-hair-colour-package",
          "superior-conditioning-treatment"
        ],
        homeCareBundles: {
          title: 'Lock in your blonde at home',
          intro: 'Full head foils are an investment. The aftercare routine is what makes them last six to eight months instead of fading brassy in six weeks.',
          products: [
          { name: 'Pure Forever Blonde Shampoo', link: 'https://hairpinns.com/products/pure-forever-blonde-shampoo', reason: 'Use twice a week to neutralise brass. Not every wash, that turns hair purple.' },
          { name: 'Pure Forever Blonde Conditioner', link: 'https://hairpinns.com/products/pure-forever-blonde-conditioner', reason: 'The matching half. Always use the conditioner after the purple shampoo.' },
          { name: 'Juuce Bond Repair Shampoo', link: 'https://hairpinns.com/products/juuce-bond-repair-shampoo', reason: "Daily wash on the days you're not using purple. Rebuilds what the foil work broke." },
          { name: 'Juuce Solar Enz', link: 'https://hairpinns.com/products/juuce-protect-solar-enz', reason: 'UV protection leave-in. Without this, the sun pulls your blonde to brass in two weekends.' }
          ]
        }
      },
      {
        slug: "half-head-foils-cut-blowdry",
        title: "1/2 Head of Foils, Cut & Blow-dry",
        tagline: "Beautiful dimension with the perfect package",
        quickAnswer: "The 1/2 Head of Foils package combines face-framing highlights on the crown and top sections with a style cut and blow-dry. Perfect for maintaining existing blonde or adding subtle brightness in one 2h 15min appointment.",
        duration: "2h 15min",
        price: "from A$ 260",
        description: "This package combines half-head highlights with a style cut and blow-dry for a fresh, dimensional look. Short hair A$260, mid-length A$265, long hair A$275. Perfect for maintaining brightness around the face or adding subtle highlights. Toner is not included. Pricing may vary with hair length. Prices vary with hair length. Jena will confirm your final price.",
        metaDescription: "Half head foils Bangor. Highlights with cut and blow-dry, from A$260. Book your appointment at Hair Pinns NSW.",
        whatsIncluded: [
          "1/2 head of strategically placed foils",
          "Colour consultation and formulation",
          "Precision style cut",
          "Relaxing shampoo and conditioning",
          "Professional blow-dry",
          "Colour care guidance"
        ],
        whoItsFor: [
          "Anyone wanting face-framing highlights",
          "Those maintaining existing blonde",
          "Clients seeking subtle brightness",
          "People wanting an all-in-one pampering session"
        ],
        process: [
          {
            step: "Strategic Planning",
            description: "We determine the best placement for foils to brighten your face and complement your features."
          },
          {
            step: "Highlight Application",
            description: "Foils are placed where they'll have maximum impact, usually around the face, crown, and top sections."
          },
          {
            step: "Cut & Finish",
            description: "Your hair is cut to enhance your style, then blow-dried to perfection so you leave feeling fabulous."
          }
        ],
        benefits: [
          "Lower maintenance than full head",
          "Face-framing brightness",
          "Perfect for subtle changes",
          "Complete service in one appointment",
          "Great for colour maintenance",
          "Natural-looking dimension"
        ],
        faqs: [
          {
            question: "What's the difference between half head and full head foils?",
            answer: "Half head focuses on the crown and face-framing areas, while full head covers your entire head. Half head is perfect for maintaining existing colour or adding subtle brightness."
          },
          {
            question: "Can I get a half head if I've never had highlights before?",
            answer: "Absolutely! Half head is a great starting point to try highlights without committing to a full head."
          }
        ],
        relatedServices: [
          "full-head-foils-package",
          "quarter-head-foils-cut-blowdry",
          "mid-length-colour-package"
        ],
        homeCareBundles: {
          title: 'Same routine as full head, fewer foils to maintain',
          intro: "Half head foils need the same aftercare attention as a full head. Use this routine and you'll stretch your gap between appointments by two to four weeks.",
          products: [
          { name: 'Pure Forever Blonde Shampoo & Conditioner', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Twice-weekly purple shampoo and conditioner combo. Keeps tone cool.' },
          { name: 'Juuce Bond Repair Shampoo', link: 'https://hairpinns.com/products/juuce-bond-repair-shampoo', reason: 'Daily wash. Rebuilds bonds the foiling work broke.' },
          { name: 'Juuce Heat Shield', link: 'https://hairpinns.com/products/juuce-heat-shield', reason: 'Before every blow-dry or straightener. Non-negotiable on lightened hair.' },
          { name: 'Juuce Solar Enz', link: 'https://hairpinns.com/products/juuce-protect-solar-enz', reason: "UV defence so summer doesn't undo your colour appointment." }
          ]
        }
      },
      {
        slug: "quarter-head-foils-cut-blowdry",
        title: "1/4 Head Foils, Cut & Blow-dry",
        tagline: "Subtle enhancement for a fresh look",
        quickAnswer: "The 1/4 Head Foils package includes strategically placed highlights around the face and parting, plus a cut and blow-dry. Ideal for maintenance or subtle face-framing brightness in about 2h 15min.",
        duration: "2h 15min",
        price: "from A$ 235",
        description: "Perfect for maintenance or adding just a touch of brightness, this package includes strategically placed quarter-head foils, a precision cut, and beautiful blow-dry. Short hair A$235, mid-length A$240, long hair A$250. Toner is not included. Pricing may vary with hair length. Prices vary with hair length. Jena will confirm your final price.",
        metaDescription: "Quarter head foils Bangor. Highlights with cut and blow-dry, from A$235. Explore the options at Hair Pinns NSW.",
        whatsIncluded: [
          "1/4 head of precision foils",
          "Custom colour placement",
          "Professional haircut",
          "Relaxing wash and conditioning",
          "Styled blow-dry",
          "Maintenance advice"
        ],
        whoItsFor: [
          "Clients maintaining existing highlights",
          "Those wanting subtle face-framing brightness",
          "Anyone on a budget but wanting quality colour",
          "People with naturally light hair needing a touch-up"
        ],
        process: [
          {
            step: "Precision Placement",
            description: "We carefully select the most impactful areas for foils, typically around the face and parting."
          },
          {
            step: "Colour Development",
            description: "While your colour processes, you can relax with a magazine and a cuppa."
          },
          {
            step: "Cut & Style",
            description: "Fresh cut and blow-dry complete your transformation with a polished, put-together look."
          }
        ],
        benefits: [
          "Budget-friendly colour option",
          "Minimal maintenance required",
          "Quick refresh for existing colour",
          "Naturally brightens your face",
          "Complete package with cut included",
          "Less time commitment than larger services"
        ],
        faqs: [
          {
            question: "Is quarter head enough for a noticeable difference?",
            answer: "Yes! When placed strategically around the face and part, quarter head foils create beautiful brightness where it matters most."
          },
          {
            question: "How often should I get quarter head foils?",
            answer: "Every 10-14 weeks is typical, though it depends on your hair growth and natural colour."
          }
        ],
        relatedServices: [
          "half-head-foils-cut-blowdry",
          "toner",
          "short-hair-colour-package"
        ],
        homeCareBundles: {
          title: 'Quarter head is light maintenance, but still maintenance',
          intro: 'Quarter head foils need less aftercare than a full head, but you still want to protect what you paid for. These three are the core kit.',
          products: [
          { name: 'Pure Forever Blonde Shampoo & Conditioner', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Once a week is enough for quarter head foils. Tones the brightened pieces.' },
          { name: 'Juuce Radiant Colour Shampoo', link: 'https://hairpinns.com/products/juuce-radiant-colour-shampoo', reason: 'Your daily wash. Locks in colour and slows fade.' },
          { name: 'Juuce Heat Shield', link: 'https://hairpinns.com/products/juuce-heat-shield', reason: 'Before every heat tool. Quarter head foil pieces fade fastest if you skip this.' }
          ]
        }
      }
    ]
  },
  {
    slug: "colouring-packages",
    title: "Colouring Packages",
    priceProofId: SERVICE_PRICE_PROOF_ID,
    services: [
      {
        slug: "long-hair-colour-package",
        title: "Long Hair Colour Package",
        tagline: "Complete colour transformation for long locks",
        quickAnswer: "Long hair colour packages include a cut and blow-dry. Regrowth tint is A$200, full colour A$225, quarter foils A$250, half head A$275, full head A$300, and regrowth plus up to 20 foils A$290. Prices vary with hair length. Jena will confirm your final price.",
        duration: "2h 15min",
        price: "from A$ 200",
        description: "Long hair colour packages include a cut and blow-dry. Regrowth tint A$200, full colour A$225, quarter foils A$250, half head A$275, full head A$300, regrowth plus up to 20 foils A$290. Toner, if needed, is extra from A$45. Prices vary with hair length. Jena will confirm your final price. If you are choosing between permanent colour, a demi refresh or a gloss, the [plain-English colour guide](/blog/permanent-vs-semi-permanent-vs-demi-permanent-vs-gloss) explains the difference.",
        metaDescription: "Long hair colour package in Bangor. Full colour or regrowth with cut and blow-dry, from A$200 at Hair Pinns.",
        whatsIncluded: [
          "Regrowth or full head colour",
          "Colour consultation and formulation",
          "Precision cut for long hair",
          "Deep conditioning treatment",
          "Professional blow-dry and styling",
          "Colour care recommendations"
        ],
        whoItsFor: [
          "Women with long hair past shoulders",
          "Those covering grey or changing colour",
          "Anyone wanting a complete refresh",
          "Clients maintaining existing colour"
        ],
        process: [
          {
            step: "Colour Consultation",
            description: "We discuss your colour goals and create the perfect shade for you."
          },
          {
            step: "Application & Processing",
            description: "Colour is carefully applied to regrowth or full head, depending on your needs."
          },
          {
            step: "Cut, Condition & Style",
            description: "Hair is cut, deeply conditioned, and blow-dried to perfection."
          }
        ],
        benefits: [
          "Complete colour service in one visit",
          "Professional colour-safe products",
          "Covers grey completely",
          "Long-lasting, vibrant results",
          "Leaves hair soft and shiny",
          "All-inclusive package"
        ],
        faqs: [
          {
            question: "How often should I colour my long hair?",
            answer: "Every 6-8 weeks for regrowth touch-ups, or 10-12 weeks for full colour refresh depending on your natural growth rate."
          },
          {
            question: "Will colouring damage my long hair?",
            answer: "With quality products and proper aftercare, damage is minimal. We include a deep conditioning treatment and recommend colour-safe products."
          }
        ],
        relatedServices: [
          "mid-length-colour-package",
          "long-thick-straight-up-smoothing",
          "superior-conditioning-treatment"
        ],
        homeCareBundles: {
          title: 'Long colour needs long-term protection',
          intro: 'Long hair holds a lot of colour and loses it fastest. The right wash routine doubles the time between top-ups.',
          products: [
          { name: 'Juuce Radiant Colour Shampoo', link: 'https://hairpinns.com/products/juuce-radiant-colour-shampoo', reason: 'Daily wash. Locks in colour, slows fade, smells incredible.' },
          { name: 'Juuce Radiant Colour Conditioner', link: 'https://hairpinns.com/products/juuce-radiant-colour-conditioner', reason: 'Matched conditioner. Always pair the two, not with anything else.' },
          { name: 'Pure hair care', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Browse the current Pure range for leave-in care suited to long hair.' },
          { name: 'Pure Sacred Mask', link: 'https://hairpinns.com/products/pure-sacred-mask-hydrating-hair-treatment', reason: 'Weekly Sunday-night ritual. Colour-treated long hair drinks moisture.' }
          ]
        }
      },
      {
        slug: "mid-length-colour-package",
        title: "Mid-Length Colour Package",
        tagline: "Perfect colour for mid-length hair",
        quickAnswer: "Mid-length colour packages include a cut and blow-dry. Regrowth tint is A$190, full colour A$205, quarter foils A$240, half head A$265, full head A$290, and regrowth plus up to 20 foils A$280. Prices vary with hair length. Jena will confirm your final price.",
        duration: "2h 15min",
        price: "from A$ 190",
        description: "Mid-length colour packages include a cut and blow-dry. Regrowth tint A$190, full colour A$205, quarter foils A$240, half head A$265, full head A$290, regrowth plus up to 20 foils A$280. Toner, if needed, is extra from A$45. Prices vary with hair length. Jena will confirm your final price.",
        metaDescription: "Mid-length colour package Bangor. Regrowth or full colour with cut and blow-dry, from A$190. Book at Hair Pinns NSW.",
        whatsIncluded: [
          "Regrowth or full colour application",
          "Custom colour matching",
          "Style cut",
          "Conditioning treatment",
          "Professional blow-dry",
          "Aftercare advice"
        ],
        whoItsFor: [
          "Anyone with shoulder-length hair",
          "Those maintaining current colour",
          "Clients covering grey roots",
          "People wanting a colour refresh"
        ],
        process: [
          {
            step: "Consultation",
            description: "We determine whether you need regrowth or full colour and select your perfect shade."
          },
          {
            step: "Colour Application",
            description: "Professional colour is applied to achieve even, beautiful results."
          },
          {
            step: "Finish & Style",
            description: "Fresh cut and blow-dry complete your transformation."
          }
        ],
        benefits: [
          "Great value all-in-one package",
          "Even colour coverage",
          "Fresh cut included",
          "Saves time with combined services",
          "Professional results",
          "Leaves hair healthy and shiny"
        ],
        faqs: [
          {
            question: "What's the difference between regrowth and full colour?",
            answer: "Regrowth covers new growth at the roots only. Full colour refreshes your entire head. We'll recommend which is best during consultation."
          },
          {
            question: "Can I change my colour completely?",
            answer: "Yes! During consultation we'll discuss the best approach for your desired colour, whether subtle or dramatic."
          }
        ],
        relatedServices: [
          "long-hair-colour-package",
          "short-hair-colour-package",
          "half-head-foils-cut-blowdry"
        ],
        homeCareBundles: {
          title: 'Mid-length colour routine',
          intro: 'Mid-length hair is the sweet spot. Easier to maintain than long, more product than short. This routine keeps your colour looking salon-fresh for weeks.',
          products: [
          { name: 'Juuce Radiant Colour Shampoo & Conditioner', link: 'https://hairpinns.com/collections/juuce-botanicals', reason: 'Daily routine. Always use the matching pair.' },
          { name: 'Pure Sacred Mask', link: 'https://hairpinns.com/products/pure-sacred-mask-hydrating-hair-treatment', reason: 'Weekly hydration mask. Colour-treated mid-length hair benefits hugely.' },
          { name: 'Juuce Botanic Oil Serum', link: 'https://hairpinns.com/products/juuce-botanic-oil-serum', reason: 'Daily finishing oil. Adds the shine that makes new colour look new.' }
          ]
        }
      },
      {
        slug: "short-hair-colour-package",
        title: "Short Hair Colour Package",
        tagline: "Quick colour refresh for short styles",
        quickAnswer: "Short hair colour packages include a cut and blow-dry. Regrowth tint is A$185, full colour A$190, quarter foils A$235, half head A$260, full head A$285, and regrowth plus up to 20 foils A$245. Prices vary with hair length. Jena will confirm your final price.",
        duration: "2 hours",
        price: "from A$ 185",
        description: "Short hair colour packages include a cut and blow-dry. Regrowth tint A$185, full colour A$190, quarter foils A$235, half head A$260, full head A$285, regrowth plus up to 20 foils A$245. Toner, if needed, is extra from A$45. Prices vary with hair length. Jena will confirm your final price.",
        metaDescription: "Short hair colour package in Bangor. Regrowth or full colour with cut and blow-dry, from A$185. Check current options at Hair Pinns.",
        whatsIncluded: [
          "Regrowth or full colour",
          "Colour consultation",
          "Precision short haircut",
          "Conditioning treatment",
          "Styled blow-dry or finish",
          "Product recommendations"
        ],
        whoItsFor: [
          "Anyone with short hair (above shoulders)",
          "Those maintaining a short style",
          "Clients wanting efficient colour service",
          "People with quick-growing greys"
        ],
        process: [
          {
            step: "Quick Consultation",
            description: "We assess your regrowth and discuss your colour needs."
          },
          {
            step: "Colour Application",
            description: "Efficient colour application for short hair ensures even coverage."
          },
          {
            step: "Cut & Style",
            description: "Precision cut and professional finish complete your look."
          }
        ],
        benefits: [
          "Perfect for short styles",
          "Less product needed",
          "Quick processing time",
          "Complete service package",
          "Refreshes cut and colour together",
          "Great value"
        ],
        faqs: [
          {
            question: "How often do I need to colour short hair?",
            answer: "Typically every 4-6 weeks as short hair shows regrowth more quickly, especially with lighter colours or grey coverage."
          },
          {
            question: "Is this suitable for pixie cuts?",
            answer: "Absolutely! This package is perfect for pixie, bob, and other short styles."
          }
        ],
        relatedServices: [
          "mid-length-colour-package",
          "quarter-head-foils-cut-blowdry",
          "short-wash-cut-blowdry"
        ],
        homeCareBundles: {
          title: 'Short colour, minimal maintenance, maximum vibrancy',
          intro: "Short colour-treated hair is the easiest to maintain, which is good because you're cutting it more often. Keep it simple, keep it consistent.",
          products: [
          { name: 'Juuce Radiant Colour Shampoo & Conditioner', link: 'https://hairpinns.com/collections/juuce-botanicals', reason: 'Daily routine. Locks in tone, slows fade.' },
          { name: 'Juuce Botanic Oil Serum', link: 'https://hairpinns.com/products/juuce-botanic-oil-serum', reason: 'Tiny amount on the ends after each blow-dry.' },
          { name: 'Juuce Heat Shield', link: 'https://hairpinns.com/products/juuce-heat-shield', reason: 'Short hair gets styled more. Heat protection matters even more.' }
          ]
        }
      }
    ]
  },
  {
    slug: "cut-packages",
    title: "Cut & Blow-dry Packages",
    priceProofId: SERVICE_PRICE_PROOF_ID,
    services: [
      {
        slug: "long-hair-wash-cut-blowdry",
        title: "Long Cut/Blow-dry",
        tagline: "Pampered experience for beautiful long hair",
        quickAnswer: "Long Cut/Blow-dry is the one-hour cut and finish option for long hair on Jena's current Fresha menu. Check the booking page for the final details before confirming.",
        duration: "1h",
        price: "A$ 105",
        description: "The ultimate refresh for long hair. Enjoy a relaxing wash, precision cut, and professional blow-dry that leaves your long locks looking absolutely gorgeous.",
        metaDescription: "Book a long hair wash, cut and blow-dry at Hair Pinns in Bangor. A one-hour appointment with Jena includes a precision cut and professional styling.",
        whatsIncluded: [
          "Luxurious hair wash with scalp massage",
          "Deep conditioning treatment",
          "Precision cut maintaining length or reshaping",
          "Professional blow-dry and styling",
          "Style advice for at-home maintenance"
        ],
        whoItsFor: [
          "Anyone with hair past shoulders",
          "Those wanting to maintain healthy long hair",
          "Clients needing regular trims",
          "People seeking a pampering experience"
        ],
        process: [
          {
            step: "Relaxing Wash",
            description: "Enjoy a thorough cleanse with scalp massage and conditioning."
          },
          {
            step: "Precision Cutting",
            description: "We carefully trim split ends or reshape your style while maintaining length."
          },
          {
            step: "Professional Styling",
            description: "Beautiful blow-dry that showcases your healthy, freshly cut hair."
          }
        ],
        benefits: [
          "Maintains long hair health",
          "Removes split ends",
          "Adds shape and movement",
          "Relaxing scalp massage included",
          "Professional styling tips",
          "Leave feeling pampered"
        ],
        faqs: [
          {
            question: "How much length will be cut?",
            answer: "That's entirely up to you! During consultation we'll discuss whether you want a trim, reshape, or more dramatic cut."
          },
          {
            question: "How often should I get my long hair cut?",
            answer: "Every 8-12 weeks to maintain health and prevent split ends from traveling up the hair shaft."
          }
        ],
        relatedServices: [
          "mid-length-wash-cut-blowdry",
          "long-hair-colour-package",
          "superior-conditioning-treatment"
        ],
        homeCareBundles: {
          title: 'Make this blow-dry last days, not hours',
          intro: 'A salon blow-dry should look fresh for three to four days. This take-home kit is what makes that possible.',
          products: [
          { name: 'Pure Lamellar Vitality Shampoo & Conditioner', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Lightweight daily wash. My number one pick for any hair type.' },
          { name: 'Juuce Heat Shield', link: 'https://hairpinns.com/products/juuce-heat-shield', reason: 'Before any styling. Long hair is fragile at the ends, heat shield is mandatory.' },
          { name: 'Juuce Botanic Oil Serum', link: 'https://hairpinns.com/products/juuce-botanic-oil-serum', reason: 'Mid-lengths to ends. Smooths, shines, controls flyaways.' },
          { name: 'Pure hair care', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Browse the current Pure range for lightweight care through the ends.' }
          ]
        }
      },
      {
        slug: "mid-length-wash-cut-blowdry",
        title: "Mid-Length Cut/Blowdry",
        tagline: "Perfect trim and style for mid-length hair",
        quickAnswer: "Mid-Length Wash, Cut & Blow-dry includes cleansing shampoo, nourishing conditioner, style cut, and professional blow-dry for shoulder-length hair. A complete refresh in about 1 hour.",
        duration: "1h",
        price: "A$ 95",
        description: "Complete hair service for shoulder-length hair. Includes relaxing wash, precision cut, and beautiful blow-dry.",
        metaDescription: "Mid-length cut and blow-dry Bangor. Wash, cut and styling for shoulder-length hair, A$95. Book at Hair Pinns.",
        whatsIncluded: [
          "Cleansing shampoo with massage",
          "Nourishing conditioner",
          "Style cut or trim",
          "Professional blow-dry",
          "Styling recommendations"
        ],
        whoItsFor: [
          "Anyone with shoulder-length hair",
          "Those maintaining a mid-length style",
          "Clients needing regular maintenance",
          "People wanting a refresh"
        ],
        process: [
          {
            step: "Wash & Condition",
            description: "Relaxing cleanse prepares your hair for cutting."
          },
          {
            step: "Precision Cut",
            description: "We shape your mid-length hair to perfection."
          },
          {
            step: "Style & Finish",
            description: "Beautiful blow-dry brings out the best in your new cut."
          }
        ],
        benefits: [
          "Maintains perfect mid-length",
          "Removes damaged ends",
          "Adds body and shape",
          "Quick yet thorough",
          "Great value service",
          "Professional results"
        ],
        faqs: [
          {
            question: "Can I change my style during this service?",
            answer: "Absolutely! We can discuss any style changes you'd like during the consultation before cutting."
          }
        ],
        relatedServices: [
          "long-hair-wash-cut-blowdry",
          "short-wash-cut-blowdry",
          "mid-length-colour-package"
        ],
        homeCareBundles: {
          title: 'Daily routine for fresh-cut mid-length',
          intro: 'Mid-length hair is the most versatile. Get the daily routine right and your cut keeps its shape for eight weeks easy.',
          products: [
          { name: 'Pure Lamellar Vitality Shampoo & Conditioner', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Daily lightweight wash. Works for almost every hair type.' },
          { name: 'Juuce Heat Shield', link: 'https://hairpinns.com/products/juuce-heat-shield', reason: 'Before any heat tool. The single most underused product in most bathrooms.' },
          { name: 'Juuce Botanic Oil Serum', link: 'https://hairpinns.com/products/juuce-botanic-oil-serum', reason: 'Two pumps before blow-drying. Adds shine and stops frizz.' }
          ]
        }
      },
      {
        slug: "short-wash-cut-blowdry",
        title: "Short Hair Cut & Blowdry",
        tagline: "Keep your short style sharp and fresh",
        quickAnswer: "Short Hair Cut & Blowdry is the 45-minute cut and finish option on Jena's current Fresha menu. Check the booking page for the final details before confirming.",
        duration: "45min",
        price: "A$ 90",
        description: "Maintain your short hairstyle with a professional wash, precision cut, and styled finish.",
        metaDescription: "Short hair cut and blow-dry Bangor. Wash, cut and styling, A$90. Maintain your short style at Hair Pinns.",
        whatsIncluded: [
          "Thorough hair wash",
          "Conditioning treatment",
          "Precision short haircut",
          "Styled blow-dry or finish",
          "Maintenance advice"
        ],
        whoItsFor: [
          "Anyone with short hair above shoulders",
          "Those with pixie cuts or bobs",
          "Clients needing frequent trims",
          "People wanting to maintain their shape"
        ],
        process: [
          {
            step: "Cleanse",
            description: "Quick, efficient wash prepares hair for cutting."
          },
          {
            step: "Precision Cutting",
            description: "We maintain or refine your short style shape."
          },
          {
            step: "Finish",
            description: "Professional styling showcases your fresh cut."
          }
        ],
        benefits: [
          "Maintains short style shape",
          "Quick turnaround time",
          "Professional precision",
          "Great for frequent trims",
          "Affordable maintenance",
          "Leave looking sharp"
        ],
        faqs: [
          {
            question: "How often should I get my short hair cut?",
            answer: "Every 4-6 weeks to maintain the shape and style of short haircuts."
          }
        ],
        relatedServices: [
          "mid-length-wash-cut-blowdry",
          "short-hair-colour-package",
          "kids-cut-blowdry-bundle"
        ],
        homeCareBundles: {
          title: 'Short hair routine, no fuss',
          intro: 'Short hair is low maintenance but you still want it looking fresh. Three products, two minutes a day.',
          products: [
          { name: 'Pure Lamellar Vitality Shampoo & Conditioner', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: "Lightweight daily wash. Doesn't weigh down short styles." },
          { name: 'Juuce Heat Shield', link: 'https://hairpinns.com/products/juuce-heat-shield', reason: 'Before any styling. Short hair gets styled often, heat shield is the difference between healthy and fried.' },
          { name: 'Tame Texture Wax Stick', link: 'https://hairpinns.com/products/tame-texture-wax-stick', reason: 'Finish stick for control on shorter styles. Tiny amount, big difference.' }
          ]
        }
      },
      {
        slug: "kids-cut-blowdry-bundle",
        title: "Kids Cut & Blow-dry Bundle",
        tagline: "Pamper your kids with a professional salon experience",
        quickAnswer: "The Kids Cut & Blow-dry Bundle is listed as a one-hour appointment on Jena's current Fresha menu. Check the booking page for the final details before confirming.",
        duration: "1h",
        price: "A$ 70",
        description: "Pamper your kids with a deep cleanse shampoo, relaxing head massage and condition paired with a haircut and blowdry.",
        metaDescription: "Book a kids haircut and blow-dry at Hair Pinns in Bangor. The one-hour salon bundle includes a wash, condition, age-appropriate cut and styling.",
        whatsIncluded: [
          "Deep cleanse shampoo",
          "Relaxing head massage",
          "Nourishing conditioner",
          "Age-appropriate haircut",
          "Fun blow-dry styling"
        ],
        whoItsFor: [
          "Kids who need regular haircuts",
          "Parents wanting a salon experience for children",
          "Kids preparing for special events",
          "Children who enjoy being pampered"
        ],
        process: [
          {
            step: "Fun Wash Time",
            description: "Gentle cleanse with scalp massage makes washing fun."
          },
          {
            step: "Kid-Friendly Cutting",
            description: "Patient, careful cutting while keeping kids comfortable."
          },
          {
            step: "Style & Smile",
            description: "Fun blow-dry that makes them feel special."
          }
        ],
        benefits: [
          "Kid-friendly environment",
          "Removes scalp buildup",
          "Knot-free smooth hair",
          "Teaches good hair care",
          "Professional results",
          "Makes haircuts enjoyable"
        ],
        faqs: [
          {
            question: "What age is this suitable for?",
            answer: "This package is perfect for kids of all ages who can sit comfortably in the salon chair."
          },
          {
            question: "My child gets nervous at the salon. Can you help?",
            answer: "Absolutely! Jena is experienced with kids and creates a calm, friendly environment. We go at your child's pace."
          }
        ],
        relatedServices: [
          "primary-formal-hairstyle",
          "high-school-formal-hairstyle",
          "kids-blowdry"
        ],
        homeCareBundles: {
          title: 'Make wash day easier for everyone',
          intro: 'Kids hair gets tangled fast and nobody enjoys morning brush fights. These three are the ones I send home with every kid client.',
          products: [
          { name: 'Wet Brush Original Detangler', link: 'https://hairpinns.com/products/wet-brush-original-detangler', reason: 'Detangles wet hair without breaking. The end of brush-time tears.' },
          { name: 'Juuce Knot Knotty Detangler', link: 'https://hairpinns.com/products/juuce-knot-knotty-detangler', reason: 'Spray-in detangler. Spritz it on wet or dry hair before the brush comes out.' },
          { name: 'Pure hair care', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Browse the current Pure range for leave-in care through the ends.' }
          ]
        }
      }
    ]
  },
  {
    slug: "kids-formal",
    title: "Kids Formal Hairstyles",
    priceProofId: SERVICE_PRICE_PROOF_ID,
    services: [
      {
        slug: "primary-formal-hairstyle",
        title: "Primary Formal Hairstyle",
        tagline: "Make their special day unforgettable",
        quickAnswer: "Primary Formal Hairstyle is professional styling for primary school formals. Curls, braids, or upstyles with strong-hold finish. Age-appropriate looks that last through the event, about 45 minutes.",
        duration: "45min",
        price: "A$ 75",
        description: "Beautiful formal styling for primary school events. We create age-appropriate, long-lasting styles that make kids feel special.",
        metaDescription: "Primary school formal hair in Bangor. Kids formal hairstyling, 45 minutes, A$75. Check the current booking options at Hair Pinns.",
        whatsIncluded: [
          "Style consultation with child and parent",
          "Hair preparation and styling",
          "Curls, braids, or upstyle as desired",
          "Accessories placement (if provided)",
          "Strong-hold finish for long-lasting style"
        ],
        whoItsFor: [
          "Kids attending primary school formals",
          "Special occasions like communions or parties",
          "Children wanting to feel grown-up",
          "Parents seeking professional styling"
        ],
        process: [
          {
            step: "Style Planning",
            description: "We discuss style ideas with you and your child to pick the perfect look."
          },
          {
            step: "Hair Preparation",
            description: "Hair is prepped and ready for styling with appropriate products."
          },
          {
            step: "Creating Magic",
            description: "Beautiful styling brings the chosen look to life."
          }
        ],
        benefits: [
          "Age-appropriate formal styles",
          "Lasts through the whole event",
          "Makes kids feel special",
          "Professional quality",
          "Parent-approved looks",
          "Photo-ready results"
        ],
        faqs: [
          {
            question: "Should we book a trial before the formal?",
            answer: "It's not essential for primary formals, but if your child has a very specific look in mind, a trial can be arranged."
          },
          {
            question: "Can we bring hair accessories?",
            answer: "Absolutely! Bring any ribbons, flowers, or clips you'd like incorporated into the style."
          },
          {
            question: "How long before the event should we book?",
            answer: "Aim to have hair done 1-2 hours before the event for best results."
          }
        ],
        relatedServices: [
          "high-school-formal-hairstyle",
          "kids-cut-blowdry-bundle",
          "custom-braided-hairstyle"
        ],
        homeCareBundles: {
          title: 'Hold the style without the crunch',
          intro: 'Formal hair has to last through dancing, photos, and a bus ride home. These three products do the work without making hair feel like a helmet.',
          products: [
          { name: 'Juuce Stuck Up Lacquer', link: 'https://hairpinns.com/products/juuce-stuck-up-lacquer', reason: 'Flexible hairspray that holds without crunch. Brushes out clean at the end of the night.' },
          { name: 'Wet Brush Original Detangler', link: 'https://hairpinns.com/products/wet-brush-original-detangler', reason: 'Brush out the style after the event without breaking hair.' },
          { name: 'Pure hair care', link: 'https://hairpinns.com/collections/pure-certified-organic-hair-care', reason: 'Browse the current Pure range for pre-event care through the ends.' }
          ]
        }
      },
      {
        slug: "high-school-formal-hairstyle",
        title: "High School Formal Hairstyle",
        tagline: "Stunning formal hair for your special night",
        quickAnswer: "High School Formal Hairstyle includes consultation, professional prep, advanced styling (upstyle, curls, braids), and long-lasting hold. Stunning results that photograph beautifully. About 1 hour. Trial recommended.",
        duration: "1 hour",
        price: "A$ 90",
        description: "Sophisticated formal styling for high school formals and special events. We create stunning, long-lasting looks that photograph beautifully.",
        metaDescription: "High school formal hair in Bangor. Teen formal hairstyling, one hour, A$90. Check the current booking options at Hair Pinns.",
        whatsIncluded: [
          "Detailed style consultation",
          "Professional hair preparation",
          "Advanced styling (upstyle, curls, braids)",
          "Accessory placement and finishing",
          "Long-lasting hold products",
          "Styling photos for memory"
        ],
        whoItsFor: [
          "High school students attending formals",
          "Teens going to special events",
          "Young adults wanting sophisticated styles",
          "Anyone seeking professional formal hair"
        ],
        process: [
          {
            step: "Detailed Consultation",
            description: "We look at inspiration photos and plan your dream formal hair."
          },
          {
            step: "Hair Prep & Base",
            description: "Hair is prepared with products that ensure long-lasting hold."
          },
          {
            step: "Creating Your Look",
            description: "Careful styling brings your vision to life with professional techniques."
          }
        ],
        benefits: [
          "Sophisticated, mature styling",
          "Lasts through dancing and photos",
          "Photograph beautifully",
          "Complementary to dress and makeup",
          "Professional techniques",
          "Confidence-boosting results"
        ],
        faqs: [
          {
            question: "Should I book a trial?",
            answer: "Highly recommended! A trial 1-2 weeks before ensures we perfect your look and you feel confident."
          },
          {
            question: "Can I bring inspiration photos?",
            answer: "Please do! Bring photos of styles you love so we can create something perfect for you."
          },
          {
            question: "Will my hair stay all night?",
            answer: "Yes! We use professional products and techniques to ensure your style stays perfect through the entire event."
          },
          {
            question: "When should I book for my formal?",
            answer: "Book as early as possible, especially during formal season (May-November). Last-minute bookings can be accommodated when possible."
          }
        ],
        relatedServices: [
          "straight-up-smoothing-teens",
          "primary-formal-hairstyle",
          "wedding-pp"
        ],
        homeCareBundles: {
          title: 'Formal-night kit that survives the dance floor',
          intro: 'School formals are five-hour events with a lot of movement. This kit holds the style and keeps hair healthy through it.',
          products: [
          { name: 'Juuce Stuck Up Lacquer', link: 'https://hairpinns.com/products/juuce-stuck-up-lacquer', reason: 'The hold without the crunch. Brushable, photo-friendly, no helmet hair.' },
          { name: 'Juuce Heat Shield', link: 'https://hairpinns.com/products/juuce-heat-shield', reason: 'Before any curling or straightening on formal day. Protect the colour you paid for.' },
          { name: 'Juuce Botanic Oil Serum', link: 'https://hairpinns.com/products/juuce-botanic-oil-serum', reason: 'Mid-lengths to ends after styling. Photo-ready shine.' },
          { name: 'Wet Brush Original Detangler', link: 'https://hairpinns.com/products/wet-brush-original-detangler', reason: "For the morning-after brush-out. Easier than you'd expect." }
          ]
        }
      }
    ]
  }
];
