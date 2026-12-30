import { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ServiceDirectory from "@/components/services/ServiceDirectory";
import SEOHead from "@/components/SEOHead";

import { generateOrganizationSchema, generateEnhancedLocalBusinessSchema, generateFAQPageSchema, generateBreadcrumbSchema, generateServiceItemListSchema } from "@/lib/schema";
import { getOGImage } from "@/lib/sitemap";
import { comprehensiveFAQs } from "@/data/faqs";


interface Service {
  title: string;
  subtitle?: string;
  duration?: string;
  serviceCount?: string;
  price: string;
  description?: string;
  bookOnline?: boolean;
}

interface ServiceCategory {
  id: string;
  title: string;
  services: Service[];
}

const serviceSlugMap: Record<string, string> = {
  "Mid-Length Straight Up Smoothing Treatment": "mid-length-straight-up-smoothing",
  "Long/Thick Straight Up Smoothing Treatment": "long-thick-straight-up-smoothing",
  "Straight Up Smoothing for Teens": "straight-up-smoothing-teens",
  "Full Head of Foils Package": "full-head-foils-package",
  "1/2 Head of Foils, Cut & Blow-dry": "half-head-foils-cut-blowdry",
  "1/4 Head Foils, Cut & Blow-dry": "quarter-head-foils-cut-blowdry",
  "Long Hair Colour Package": "long-hair-colour-package",
  "Mid-Length Colour Package": "mid-length-colour-package",
  "Short Hair Colour Package": "short-hair-colour-package",
  "Long Cut/Blow-dry": "long-hair-wash-cut-blowdry",
  "Mid-Length Cut/Blowdry": "mid-length-wash-cut-blowdry",
  "Short Hair Cut & Blowdry": "short-wash-cut-blowdry",
  "Kids Cut & Blow-dry Bundle": "kids-cut-blowdry-bundle",
  "Primary Formal Hairstyle": "primary-formal-hairstyle",
  "High School Formal Hairstyle": "high-school-formal-hairstyle",
};

// Fresha is the source for bookable services, except colour prices.
// Jena's January price list is the source for standalone colour services and per-length colour packages.
const colourLengthNote = "Prices vary with hair length. Jena will confirm your final price.";
const offlineColourNote = "These aren't bookable online. Text Jena to book.";
export const serviceCategories: ServiceCategory[] = [
    {
      id: "infrared-sauna",
      title: "Infrared Sauna",
      services: [
        {
          title: "Infrared Sauna",
          duration: "30min to 1h",
          description: "Infrared sauna sessions. Express Sauna is 30 minutes. The 1 hour session is the longer visit.",
          price: "from A$ 25"
        },
        {
          title: "Express Sauna",
          duration: "30min",
          description: "Express 30 minute infrared sauna session.",
          price: "A$ 25"
        },
        {
          title: "1 hour session",
          duration: "1 hour",
          description: "Up to 60 minutes for the infrared sauna, then time to cool down.",
          price: "A$ 35"
        }
      ]
    },
    {
      id: "smoothing",
      title: "Straight Up Smoothing Treatments",
      services: [
        {
          title: "Mid-Length Straight Up Smoothing Treatment",
          duration: "2h 20min",
          serviceCount: "2 services",
          price: "A$ 339"
        },
        {
          title: "Long/Thick Straight Up Smoothing Treatment",
          duration: "2h 20min",
          serviceCount: "2 services",
          description: "Discuss the intended finish, hair history and aftercare with Jena before choosing this service.",
          price: "A$ 362"
        },
        {
          title: "Straight Up Smoothing for Teens",
          duration: "2h 20min",
          serviceCount: "2 services",
          description: "A$289, 2h 20min. Fine on all hair types. Suitable for all ages, including kids.",
          price: "A$ 289"
        }
      ]
    },
    {
      id: "foil-packages",
      title: "Foil Packages",
      services: [
        {
          title: "Quarter head foils",
          description: `Foils only. Short hair colour packages that include a cut and blow-dry are listed under Colouring Packages. ${offlineColourNote}`,
          price: "A$ 145",
          bookOnline: false
        },
        {
          title: "Half head foils",
          description: `Foils only. Package prices that include a cut and blow-dry are listed under Colouring Packages. ${offlineColourNote}`,
          price: "A$ 170",
          bookOnline: false
        },
        {
          title: "Full head foils",
          description: `Foils only. Package prices that include a cut and blow-dry are listed under Colouring Packages. ${offlineColourNote}`,
          price: "A$ 195",
          bookOnline: false
        },
        {
          title: "Regrowth colour + up to 20 foils, short hair",
          description: `Regrowth colour with up to 20 foils for short hair. ${offlineColourNote}`,
          price: "A$ 155",
          bookOnline: false
        },
        {
          title: "Regrowth colour + up to 20 foils, mid-length or long hair",
          description: `Regrowth colour with up to 20 foils for mid-length or long hair. ${offlineColourNote}`,
          price: "A$ 185",
          bookOnline: false
        },
        {
          title: "Regrowth + Foils & cut/Blowdry for short/mid-length hair",
          duration: "2h 30min",
          serviceCount: "2 services",
          description: `Root touch up, highlights, cut and blow-dry package. Short hair is A$245. Mid-length hair is A$280. Every package includes a cut and blow-dry. Toner, if needed, is extra from A$45. ${colourLengthNote}`,
          price: "from A$ 245"
        },
        {
          title: "Regrowth + Foils & cut/blowdry for Long Hair",
          duration: "2h 30min",
          serviceCount: "2 services",
          description: `Every package includes a cut and blow-dry. Toner, if needed, is extra from A$45. ${colourLengthNote}`,
          price: "A$ 290"
        },
        {
          title: "1/4 Head Foils, Cut & Blow-dry",
          duration: "2h 15min",
          serviceCount: "2 services",
          description: `Enhance your hair with a 1/4 head of foils, cut and blow-dry. Short hair A$235, mid-length A$240, long hair A$250. Toner is not included. Pricing may vary with hair length. ${colourLengthNote}`,
          price: "from A$ 235"
        },
        {
          title: "1/2 Head of Foils, Cut & Blow-dry",
          duration: "2h 15min",
          serviceCount: "2 services",
          description: `This package combines highlights, style cut and blowdry in one session. Short hair A$260, mid-length A$265, long hair A$275. Toner is not included. Pricing may vary with hair length. ${colourLengthNote}`,
          price: "from A$ 260"
        },
        {
          title: "Full Head of Foils Package",
          duration: "2h 45min",
          serviceCount: "2 services",
          description: `This package includes a full head of foils, style-cut and blow-dry. Short hair A$285, mid-length A$290, long hair A$300. Toner is not included. Pricing may vary with hair length. ${colourLengthNote}`,
          price: "from A$ 285"
        }
      ]
    },
    {
      id: "colouring-packages",
      title: "Colouring Packages",
      services: [
        {
          title: "Long Hair Colour Package",
          duration: "2h 15min",
          serviceCount: "2 services",
          description: `Long hair colour packages include a cut and blow-dry. Regrowth tint A$200, full colour A$225, quarter foils A$250, half head A$275, full head A$300, regrowth plus up to 20 foils A$290. Toner, if needed, is extra from A$45. ${colourLengthNote}`,
          price: "from A$ 200"
        },
        {
          title: "Mid-Length Colour Package",
          duration: "2h 15min",
          serviceCount: "2 services",
          description: `Mid-length colour packages include a cut and blow-dry. Regrowth tint A$190, full colour A$205, quarter foils A$240, half head A$265, full head A$290, regrowth plus up to 20 foils A$280. Toner, if needed, is extra from A$45. ${colourLengthNote}`,
          price: "from A$ 190"
        },
        {
          title: "Short Hair Colour Package",
          duration: "2 hours",
          serviceCount: "2 services",
          description: `Short hair colour packages include a cut and blow-dry. Regrowth tint A$185, full colour A$190, quarter foils A$235, half head A$260, full head A$285, regrowth plus up to 20 foils A$245. Toner, if needed, is extra from A$45. ${colourLengthNote}`,
          price: "from A$ 185"
        },
        {
          title: "Full colour, short hair",
          description: `Full colour only. Toner is extra from A$45. ${offlineColourNote}`,
          price: "A$ 100",
          bookOnline: false
        },
        {
          title: "Full colour, mid-length hair",
          description: `Full colour only. Toner is extra from A$45. ${offlineColourNote}`,
          price: "A$ 110",
          bookOnline: false
        },
        {
          title: "Full colour, long hair",
          description: `Full colour only. Toner is extra from A$45. ${offlineColourNote}`,
          price: "A$ 120",
          bookOnline: false
        },
        {
          title: "Regrowth tint",
          description: offlineColourNote,
          price: "A$ 95",
          bookOnline: false
        },
        {
          title: "Men's colour",
          description: offlineColourNote,
          price: "A$ 65",
          bookOnline: false
        },
        {
          title: "Toner",
          description: offlineColourNote,
          price: "from A$ 45",
          bookOnline: false
        },
        {
          title: "Long hair package, regrowth tint",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 200"
        },
        {
          title: "Long hair package, full colour",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 225"
        },
        {
          title: "Long hair package, quarter foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 250"
        },
        {
          title: "Long hair package, half head foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 275"
        },
        {
          title: "Long hair package, full head foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 300"
        },
        {
          title: "Long hair package, regrowth + up to 20 foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 290"
        },
        {
          title: "Mid-length package, regrowth tint",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 190"
        },
        {
          title: "Mid-length package, full colour",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 205"
        },
        {
          title: "Mid-length package, quarter foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 240"
        },
        {
          title: "Mid-length package, half head foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 265"
        },
        {
          title: "Mid-length package, full head foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 290"
        },
        {
          title: "Mid-length package, regrowth + up to 20 foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 280"
        },
        {
          title: "Short hair package, regrowth tint",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 185"
        },
        {
          title: "Short hair package, full colour",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 190"
        },
        {
          title: "Short hair package, quarter foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 235"
        },
        {
          title: "Short hair package, half head foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 260"
        },
        {
          title: "Short hair package, full head foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 285"
        },
        {
          title: "Short hair package, regrowth + up to 20 foils",
          description: "Includes a cut and blow-dry. Toner, if needed, is extra from A$45.",
          price: "A$ 245"
        }
      ]
    },
    {
      id: "cut-packages",
      title: "Cut & Blow-dry Packages",
      services: [
        {
          title: "Kids Cut & Blow-dry Bundle",
          duration: "1 hour",
          description: "Pamper your kids with a deep cleanse shampoo, relaxing head massage and condition paired with a haircut and blowdry",
          price: "A$ 70"
        },
        {
          title: "Short Hair Cut & Blowdry",
          duration: "45min",
          price: "A$ 90"
        },
        {
          title: "Mid-Length Cut/Blowdry",
          duration: "1 hour",
          price: "A$ 95"
        },
        {
          title: "Long Cut/Blow-dry",
          duration: "1 hour",
          price: "A$ 105"
        }
      ]
    },
    {
      id: "braids",
      title: "Pretty Princess Braids",
      services: [
        {
          title: "Coloured Hair Braids",
          duration: "20min",
          description: "Crown braid with coloured hair extensions, or 2 braids with coloured hair extensions.",
          price: "from A$ 35"
        },
        {
          title: "Single Braid",
          duration: "15min",
          description: "Headband style braid or one directly down the centre of the head",
          price: "A$ 25"
        },
        {
          title: "Double Braids",
          duration: "20min",
          price: "A$ 35"
        },
        {
          title: "3-4 Braids (cornrows)",
          duration: "40min",
          price: "A$ 49"
        },
        {
          title: "Little Princess Crown Braid",
          duration: "20min",
          price: "A$ 35"
        },
        {
          title: "2 x Hair Braids with Coloured Extensions",
          duration: "20min",
          price: "A$ 49"
        },
        {
          title: "Custom Braided Hairstyle",
          duration: "1 hour",
          price: "from A$ 55"
        }
      ]
    },
    {
      id: "timeout",
      title: "Hair & Scalp Treatments",
      services: [
        {
          title: "Hot Towel Express Treatment Add On",
          duration: "10min",
          description: "Add a hot towel treatment to any service to relax, unwind and get the best results from a hair mask.",
          price: "A$ 15"
        },
        {
          title: "Malibu C Scalp Detox",
          duration: "1 hour",
          description: "Refresh your scalp with a gentle treatment designed to remove everyday buildup and impurities. Enjoy a soothing experience that leaves your hair feeling cleaner and your scalp revitalised. Perfect for anyone seeking a clean, balanced foundation for healthier hair.\nWe use a scope camera to check your scalp for impurities and build up then after the specialized cleanse and blowdry, we re-scope to show you the amazing results afterwards",
          price: "A$ 79"
        },
      ]
    },
    {
      id: "hair",
      title: "Hair",
      services: [
        {
          title: "Kids Blow-dry",
          duration: "30min",
          description: "Spoil your kids with a deep cleanse shampoo, condition & blow-dry\nThis is great to give your kids a deep wash to remove any scalp build up and pamper them with knot-.free smooth hair",
          price: "A$ 45"
        },
        {
          title: "Haircut",
          duration: "20min to 30min",
          description: "Clipper or men's style A$45. Women's or long non-binary cut A$62.",
          price: "from A$ 45"
        },
        {
          title: "Clipper or men's style",
          price: "A$ 45"
        },
        {
          title: "Women's or long non-binary cut",
          price: "A$ 62"
        },
        {
          title: "Hair Wash & dry off",
          duration: "15min",
          price: "A$ 21.50"
        },
        {
          title: "Fringe Trim",
          duration: "15min",
          description: "Keep your fringe perfect and pop in for a quick trim",
          price: "A$ 22.50"
        },
        {
          title: "Kids & Teens Haircuts",
          duration: "20min to 30min",
          description: "Boys 0 to 10 years A$35. Boys 11 to 17 years A$40. Girls 0 to 10 years A$40. Girls 11 to 17 years A$45.",
          price: "from A$ 35"
        },
        {
          title: "Boys haircut, 0 to 10 years",
          price: "A$ 35"
        },
        {
          title: "Boys haircut, 11 to 17 years",
          price: "A$ 40"
        },
        {
          title: "Girls haircut, 0 to 10 years",
          price: "A$ 40"
        },
        {
          title: "Girls haircut, 11 to 17 years",
          price: "A$ 45"
        }
      ]
    },
    {
      id: "styling",
      title: "Styling",
      services: [
        {
          title: "Add curls to other service",
          duration: "10min",
          price: "A$ 25"
        },
        {
          title: "GHD Curls Short/Mid-Length",
          duration: "30min",
          price: "A$ 50"
        },
        {
          title: "GHD Curls LONG",
          duration: "45min",
          price: "A$ 60"
        },
        {
          title: "Upstyle SHORT",
          duration: "30min",
          price: "A$ 90"
        },
        {
          title: "Upstyle mid-length",
          duration: "45min",
          price: "A$ 99"
        },
        {
          title: "Upstyle LONG",
          duration: "1 hour",
          description: "Long or thick hair.",
          price: "A$ 110"
        },
        {
          title: "Wedding Hairstyles",
          duration: "1 hour",
          price: "from A$ 120"
        },
        {
          title: "Iron Straight Add On",
          duration: "5min",
          description: "Straightening with irons.",
          price: "A$ 20"
        }
      ]
    },
    {
      id: "kids-formal",
      title: "Kids Formal Hairstyle",
      services: [
        {
          title: "Primary Formal Hairstyle",
          duration: "45min",
          price: "A$ 75"
        },
        {
          title: "High School Formal Hairstyle",
          duration: "1 hour",
          price: "A$ 90"
        }
      ]
    },
    {
      id: "treatments",
      title: "Treatments",
      services: [
        {
          title: "Superior Conditioning Treatment",
          duration: "20min",
          description: "Enjoy a deep scalp cleanse & a superior conditioning masque under heat for deep hydration and long-lasting shine and smoothness.\nCan be added to any hair treatment",
          price: "A$ 34"
        }
      ]
    },
    {
      id: "straight-up",
      title: "Straight Up Treatment",
      services: [
        {
          title: "Step 1- Cleanse, Treat & Heat",
          duration: "1h 20min",
          description: "Want straighter hair with less work each morning? Straight Up is completed in two parts during the same appointment. Please book both Step 1 and Step 2 so enough processing and finishing time is reserved. If you are not sure whether it suits your hair, book a consultation with Jena first.",
          price: "Free"
        },
        {
          title: "Step 2- Rinse, dry/straighten",
          duration: "2 hours",
          price: "A$ 419"
        }
      ]
    },
    {
      id: "blow-dry",
      title: "Blow Dry",
      services: [
        {
          title: "Short Hair",
          duration: "30min",
          price: "A$ 50"
        },
        {
          title: "Mid-length Hair",
          duration: "30min",
          price: "A$ 55"
        },
        {
          title: "Long Hair",
          duration: "45min",
          price: "A$ 60"
        }
      ]
    }
];

const Services = () => {
  const [activeSection, setActiveSection] = useState("smoothing");

  const totalServices = serviceCategories.reduce((total, category) => total + category.services.length, 0);

  // Scroll spy for sticky nav
  useEffect(() => {
    const handleScroll = () => {
      const sections = serviceCategories.map(cat => document.getElementById(cat.id));
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        if (section) {
          const top = section.offsetTop;
          const bottom = top + section.offsetHeight;
          if (scrollPosition >= top && scrollPosition < bottom) {
            setActiveSection(section.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Generate schemas
  const organizationSchema = generateOrganizationSchema();
  const localBusinessSchema = generateEnhancedLocalBusinessSchema("https://hairpinns.com/services");
  const faqSchema = generateFAQPageSchema(comprehensiveFAQs.map(faq => ({
    question: faq.question,
    answer: faq.answer
  })));

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: 'https://hairpinns.com' },
    { name: 'Services', url: 'https://hairpinns.com/services' },
  ]);

  // Aggregate every bookable service for AI overviews + sitelinks.
  // Prices already publicly visible on Services + ServiceDetail pages, so
  // emitting them in schema adds no new disclosure, just machine-readability.
  const serviceItemListSchema = generateServiceItemListSchema(
    serviceCategories.flatMap((category) =>
      category.services.map((svc) => {
        const detailSlug = serviceSlugMap[svc.title];
        return {
          name: svc.title,
          url: detailSlug ? `/services/${category.id}/${detailSlug}` : `/services#${category.id}`,
          description: svc.description,
          price: svc.price?.replace(/[^\d.]/g, "") || undefined,
        };
      })
    )
  );

  const schemas = [organizationSchema, localBusinessSchema, faqSchema, breadcrumbSchema, serviceItemListSchema];

  return (
    <div className="min-h-screen bg-bg">
      <SEOHead
        title="Hair Services Bangor | Colour, Smoothing & Cuts | Hair Pinns"
        description="Explore Jena's salon services, from smoothing and colour to cuts and styling. Check the current options and total price in Fresha before confirming your booking."
        canonical="https://hairpinns.com/services"
        ogImage={getOGImage('service')}
        ogType="website"
        hrefLang="en-AU"
        schemaJson={schemas}
      />

      <Header />
      <ServiceDirectory
        categories={serviceCategories}
        activeSection={activeSection}
        totalServices={totalServices}
        serviceSlugMap={serviceSlugMap}
      />

      <Footer />
    </div>
  );
};

export default Services;
