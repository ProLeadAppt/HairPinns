import { BlogPostTemplate } from "@/pages/BlogPost";
import beforePhoto from "@/assets/blog/straight-up-before-1200.webp";
import afterPhoto from "@/assets/blog/straight-up-after-1200.webp";

const post = {
    slug: "truth-about-shampoo-after-straight-up-treatment",
    title: "The Truth About Shampoo After Straight Up Treatment",
    excerpt: "As a stylist, I want my clients to get the best results from their QIQI Straight Up Treatment. Here's what you really need to know about aftercare.",
    category: "Treatments",
    date: "May 25, 2025",
    readTime: "5 min read",
    image: afterPhoto,
    imageAlt: "The same long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy",
    imageCaption: "After Straight Up smoothing. The pair below is the same hair, from behind, before and after.",
    author: "Jena Pinn",
    content: {
      introduction: "Straight Up with QIQI simply grows out. Most clients have it redone every 6 to 9 months, and some go longer. The shampoo you use in between is what I want you to get right, because the wrong one can make the hair feel rough again before you are ready to redo it.",
      beforeAfter: {
        beforeImage: beforePhoto,
        afterImage: afterPhoto,
        beforeAlt: "Long brunette hair from behind before a Straight Up smoothing treatment at Hair Pinns, with frizz and wave visible",
        afterAlt: "The same long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy",
        beforeWidth: 1000,
        beforeHeight: 1333,
        afterWidth: 1000,
        afterHeight: 886,
        caption: "Before and after Straight Up smoothing at Hair Pinns. This is the result the aftercare is looking after.",
      },
      sections: [
        {
          heading: "Why Can One Wash Make a Difference?",
          content: "If you've just had your QIQI treatment and your hair suddenly feels frizzy again after one wash, chances are the shampoo you used wasn't compatible, even if it claimed to be \"natural\" or \"hydrating.\"\n\nWhat I always look out for are two ingredients that can affect results:\n\nSulphates, harsh cleansing agents that strip the hair\nSodium chloride (salt), often used as a thickener in shampoos, but it can break down smoothing treatments\n\nEven one use of a shampoo with salt or sulphates can cause your hair to feel rougher, puffier, or less sleek; or worse- strip it out completely."
        },
        {
          heading: "It's Not About Selling You Stuff. It's About Protecting Your Results",
          content: "I only recommend salt- and sulphate-free products because I've tested them on my own clients and seen the difference. I want your QIQI Straight Up treatment to last as long as possible, not fade after a few washes."
        },
        {
          heading: "My Go-To Aftercare Recommendations:",
          content: "QIQI - The Shampoo, Conditioner & definitely the super soaker masque, made to extend and protect the treatment with longer lasting results.\nPure Haircare Goddess or Miracle Renew, gentle, clean, and smoothing.\nJuuce Heat Shield or Solar Enz, protects your hair from heat styling without buildup.\nJuuce Botanic Oil Serum - to keep that frizz away & add extra shine ✨\n\nThese aren't just \"nice to have\" products. They're the key to keeping your hair feeling the way it did when you left the salon."
        },
        {
          heading: "Not Sure What's Safe? Just Ask Me!",
          content: "If you're unsure whether a shampoo is 'Straight Up Treatment' safe, send me a photo of the ingredients or bring it to your next appointment. I'm more than happy to check. It's not about pushing products, it's about making sure you get the full value out of what you've already invested in.\n\nYou can also check my [sulphate free shampoo and conditioner guide](/blog/sulfate-free-shampoo-australia/), then show me the exact product label to confirm it suits your smoothing treatment.\n\nLet's keep your hair smooth, shiny, and manageable for as long as possible. You deserve it.\n\nHave a Happy Hair Day\n\nJena at Hair Pinns 💜"
        }
      ],
      productModule: {
        title: "Recommended Aftercare Products",
        products: [
          {
            name: "QIQI Aftercare Range",
            link: "/collections/qiqi",
            description: "Treatment-safe shampoo & conditioner"
          },
          {
            name: "Pure Goddess Range",
            link: "/collections/pure-certified-organic-hair-care",
            description: "Gentle, sulphate-free care"
          }
        ]
      },
      faqSection: [
        {
          question: "What is a Straight Up Smoothing treatment?",
          answer: "A QIQI smoothing service at Hair Pinns. It simply grows out. Most clients have it redone every 6 to 9 months, and some go longer. It is fine on all hair types. Teens from A$289, mid length A$339, long A$362. About 2 hours 20 minutes. Read the [Straight Up guide](/blog/whats-a-straight-up-smoothing-treatment).",
        },
        {
          question: "What shampoo should I use after Straight Up Smoothing?",
          answer: "Sulfate-free, sodium-chloride-free only. Juuce Smoothing or Pure Precious are Jena's go-to. Sulfates strip the treatment within weeks and undo what you paid for.",
        },
        {
          question: "Can I colour my hair after Straight Up Smoothing?",
          answer: "Discuss your colour and bleach plans before booking. QIQI notes that artificial colour may shift. Timing must follow the exact treatment and colour-service instructions.",
        },
        {
          question: "How long does Straight Up Smoothing last?",
          answer: "It simply grows out, with no harsh regrowth line. Most clients have it redone every 6 to 9 months, and some go longer.",
        },
        {
          question: "Is Straight Up Smoothing safe for coloured hair?",
          answer: "Do not assume a set gap. Discuss colour and bleach plans before booking, and follow the instructions for the exact treatment and colour service.",
        }
      ],
    },
    cta: {
      type: "call-jena",
      productPath: "https://hairpinns.com/collections/qiqi",
      customText: "Questions about aftercare products?"
    }
  } as const;

export default function BlogPostPage() {
  return <BlogPostTemplate post={post as any} />;
}
