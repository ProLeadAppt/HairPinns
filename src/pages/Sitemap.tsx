import SEOHead from "@/components/SEOHead";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { FileText, ShoppingBag, MapPin, BookOpen, Info } from "lucide-react";
import { generateWebPageSchema, generateBreadcrumbSchema } from "@/lib/schema";
import { SHOP_TAXONOMY } from "@/config/commerceNavigation";
import { UNCATEGORISED_PRODUCTS } from "@/data/uncategorisedProducts.generated.js";
import { getAllLocationSlugs, getLocationData } from "@/data/locationPages";
import { useBackToSchoolVisible } from "@/hooks/use-back-to-school-visible";

const serviceAreaLinks = [
  { title: "All Service Areas", url: "/areas" },
  ...getAllLocationSlugs()
    .map((slug) => getLocationData(slug))
    .filter((location): location is NonNullable<ReturnType<typeof getLocationData>> => Boolean(location))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((location) => ({ title: location.name, url: `/areas/${location.slug}` })),
];

const Sitemap = () => {
  const backToSchoolVisible = useBackToSchoolVisible();
  const sitemapSections = [
    {
      title: "Main Pages",
      icon: FileText,
      links: [
        { title: "Home", url: "/" },
        { title: "Services", url: "/services" },
        { title: "Straight Up Smoothing", url: "/straight-up-smoothing" },
        { title: "About Us", url: "/about" },
        { title: "Booking", url: "/booking" },
        { title: "Contact", url: "/contact" },
        { title: "Blog", url: "/blog" },
        { title: "Email updates", url: "/updates" },
        { title: "Emails", url: "/emails" },
      ]
    },
    {
      title: "Shop Hair Care",
      icon: ShoppingBag,
      links: [
        { title: "Choose how to shop", url: "/collections" },
        ...(backToSchoolVisible ? [{ title: "Back to school", url: "/back-to-school" }] : []),
        ...SHOP_TAXONOMY.flatMap((group) =>
          [...group.destinations, ...(group.secondaryDestinations || [])].map((destination) => ({
            title: `${group.label}: ${destination.name}`,
            url: destination.href,
          })),
        ),
        { title: "Shampoo & Conditioner", url: "/collections/shampoo-conditioners" },
        { title: "Treatments & Masks", url: "/collections/hair-treatments-masks" },
        { title: "Styling", url: "/collections/hair-styling-products" },
        { title: "Tools & Brushes", url: "/collections/hair-tools-brushes" },
        { title: "Bundles", url: "/collections/haircare-bundles-gift-sets" },
      ]
    },
    ...(UNCATEGORISED_PRODUCTS.length > 0 ? [{
      title: "Also available",
      icon: ShoppingBag,
      links: UNCATEGORISED_PRODUCTS.map((product) => ({
        title: product.title,
        url: `/products/${product.handle}`,
      })),
    }] : []),
    {
      title: "Service Areas",
      icon: MapPin,
      links: serviceAreaLinks
    },
    {
      title: "Shipping Destinations",
      icon: MapPin,
      links: [
        { title: "Shipping Policy", url: "/policies/shipping" },
        { title: "Shipping to New South Wales", url: "/shipping-to/new-south-wales" },
        { title: "Shipping to Victoria", url: "/shipping-to/victoria" },
        { title: "Shipping to Queensland", url: "/shipping-to/queensland" },
        { title: "Shipping to Western Australia", url: "/shipping-to/western-australia" },
        { title: "Shipping to South Australia", url: "/shipping-to/south-australia" },
        { title: "Shipping to Tasmania", url: "/shipping-to/tasmania" },
        { title: "Shipping to ACT", url: "/shipping-to/australian-capital-territory" },
        { title: "Shipping to Northern Territory", url: "/shipping-to/northern-territory" },
      ]
    },
    {
      title: "Policies & Legal",
      icon: Info,
      links: [
        { title: "Shipping Policy", url: "/policies/shipping" },
        { title: "Returns & Exchanges", url: "/policies/returns" },
        { title: "Privacy Policy", url: "/privacy" },
        { title: "Terms of Service", url: "/terms" },
      ]
    }
  ];

  const schemas = [
    generateWebPageSchema({
      name: "Sitemap",
      description: "Browse all pages on Hair Pinns website - services, products, blog articles, service areas, and policies.",
      url: "https://hairpinns.com/sitemap",
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Sitemap", url: "https://hairpinns.com/sitemap" },
    ]),
  ];

  return (
    <div className="editorial-route min-h-screen bg-background">
      <SEOHead
        title="Sitemap | Hair Pinns Bangor"
        description="Browse all pages on Hair Pinns website - services, products, blog articles, service areas, and policies."
        canonical="https://hairpinns.com/sitemap"
        schemaJson={schemas}
      />

      <Header />
      
      <main className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-h1-lg font-heading font-bold text-heading mb-4 text-center">
            Sitemap
          </h1>
          <p className="text-lg text-foreground text-center mb-12 max-w-2xl mx-auto">
            Find all pages and content on Hair Pinns website
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {sitemapSections.map((section, index) => {
              const Icon = section.icon;
              return (
                <div
                  key={index}
                  className="border border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] p-6"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--hp-lavender))] text-[hsl(var(--hp-ink))]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-heading font-semibold text-heading">
                      {section.title}
                    </h2>
                  </div>
                  <ul className="space-y-2">
                    {section.links.map((link, linkIndex) => (
                      <li key={linkIndex}>
                        <Link
                          to={link.url}
                          className="inline-flex items-center gap-2 text-foreground transition-colors hover:text-[hsl(var(--after-hours-copper))]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--after-hours-copper))]"></span>
                          {link.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Looking for our XML sitemap for search engines?
            </p>
            <a
              href="/sitemap.xml"
              className="font-semibold text-[hsl(var(--hp-ink))] underline decoration-[hsl(var(--after-hours-copper))] underline-offset-4 hover:text-[hsl(var(--after-hours-copper))]"
              target="_blank"
              rel="noopener noreferrer"
            >
              View XML Sitemap →
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Sitemap;
