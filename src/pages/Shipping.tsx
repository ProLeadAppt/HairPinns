import SEOHead from "@/components/SEOHead";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import { FREE_SHIPPING_THRESHOLD_DISPLAY } from "@/config/shippingConfig";
import Footer from "@/components/Footer";
import Section from "@/components/design-system/Section";
import SectionHeader from "@/components/design-system/SectionHeader";
import { generateBreadcrumbSchema } from "@/lib/schema";
import { shippingStates } from "@/data/shippingStates";
import { shippingCities } from "@/data/shippingCities";
import { BUSINESS_NAP } from "@/config/businessConfig";



const Shipping = () => {
  return (
    <div className="editorial-route min-h-screen flex flex-col">
      <SEOHead
        title="Free Shipping Australia-Wide | Hair Pinns Hair Care"
        description="Hair Pinns ships professional hair care products Australia-wide. Free shipping over $150. Standard and express options. Hair products delivered across Australia."
        canonical="https://hairpinns.com/policies/shipping"
        ogImage="https://hairpinns.com/og-default.jpg"
        schemaJson={[
          generateBreadcrumbSchema([
            { name: "Home", url: "https://hairpinns.com/" },
            { name: "Policies", url: "https://hairpinns.com/policies" },
            { name: "Shipping", url: "https://hairpinns.com/policies/shipping" },
          ]),
        ]}
      />
      <Header />

      <main id="main-content" tabIndex={-1} className="flex-grow">
        <Section className="pt-xl">
          <SectionHeader as="h1" title="Shipping Policy" />
          <div className="max-w-3xl mx-auto prose prose-lg">
            <p className="text-foreground leading-relaxed mb-6">
              At Hair Pinns, we get your hair care products to you
              as quickly and safely as possible.
            </p>

            {/* Free shipping callout */}
            <div className="mb-8 border border-[hsl(var(--after-hours-copper)/0.45)] bg-[hsl(var(--after-hours-cream))] p-5 text-center">
              <p className="text-lg font-semibold text-heading">Free shipping on orders over {FREE_SHIPPING_THRESHOLD_DISPLAY}</p>
              <p className="text-sm text-muted-foreground mt-1">Standard delivery, anywhere in Australia</p>
            </div>

            <h2 className="text-h2 font-heading text-heading mt-8 mb-4">Shipping Rates</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
              <div className="border border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] p-4 text-center">
                <p className="text-sm text-muted-foreground">Standard</p>
                <p className="text-xl font-bold text-heading">$9.95</p>
                <p className="text-xs text-muted-foreground">See destination estimates below</p>
              </div>
              <div className="border border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] p-4 text-center">
                <p className="text-sm text-muted-foreground">Express</p>
                <p className="text-xl font-bold text-heading">$14.95</p>
                <p className="text-xs text-muted-foreground">Timing varies by destination</p>
              </div>
              <div className="border border-[hsl(var(--after-hours-copper)/0.45)] bg-[hsl(var(--after-hours-cream))] p-4 text-center">
                <p className="text-sm font-medium text-[hsl(var(--hp-ink))]">Orders {FREE_SHIPPING_THRESHOLD_DISPLAY}+</p>
                <p className="text-xl font-bold text-[hsl(var(--after-hours-copper))]">FREE</p>
                <p className="text-xs text-muted-foreground">Standard delivery</p>
              </div>
            </div>

            {/* Visual timeline */}
            <h2 className="text-h2 font-heading text-heading mt-8 mb-4">How It Works</h2>
            <div className="flex items-center justify-between max-w-lg mx-auto mb-8">
              {[
                { step: "Order", desc: "Place your order" },
                { step: "Pack", desc: "1-2 business days processing" },
                { step: "Ship", desc: "Delivery varies by destination" },
                { step: "Enjoy", desc: "At your door" },
              ].map((s, i) => (
                <div key={s.step} className="flex flex-col items-center text-center flex-1">
                  <div className="mb-1 flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--hp-lavender))] text-xs font-bold text-[hsl(var(--hp-ink))]">{i + 1}</div>
                  <p className="text-xs font-medium text-heading">{s.step}</p>
                  <p className="text-[10px] text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>

            <h2 className="text-h2 font-heading text-heading mt-8 mb-4">Delivery Areas</h2>
            <p className="text-foreground leading-relaxed mb-4">
              We ship to Australia only. Every Australian state and territory: New South Wales, Victoria, Queensland, Western Australia, South Australia, Tasmania, Northern Territory, and Australian Capital Territory.
            </p>
            <p className="text-foreground leading-relaxed mb-4">
              We deliver to Melbourne, Brisbane, Perth, Sydney, Adelaide, Darwin, Hobart, Canberra, Gold Coast, Newcastle, Wollongong and all of Australia.{" "}
              <a href="/blog/hair-products-melbourne-brisbane-perth-australia" className="font-medium text-[hsl(var(--hp-ink))] underline decoration-[hsl(var(--after-hours-copper))] underline-offset-4 hover:text-[hsl(var(--after-hours-copper))]">
                Read our guide to hair products Melbourne, Brisbane & Perth
              </a>.
            </p>
            <p className="text-foreground leading-relaxed mb-6">
              Local Sutherland Shire customers may also choose in-store pickup at no additional cost.
            </p>

            <p className="text-sm text-muted-foreground mb-4">
              Delivery times below are estimates after dispatch. Allow 1-2 business days for processing.
            </p>

            {/* State landing pages, each has unique delivery times, climate-
                appropriate product picks, and FAQs for that state's hair-care
                challenges. Internal links here help crawlers discover the
                cluster. */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 mb-8 not-prose">
              {Object.values(shippingStates).map((s) => (
                <Link
                  key={s.slug}
                  to={`/shipping-to/${s.slug}`}
                  className="block border border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] px-3 py-2 text-center transition-colors hover:border-[hsl(var(--after-hours-copper))] hover:text-[hsl(var(--after-hours-copper))]"
                >
                  <span className="text-sm font-medium">{s.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {s.standardDeliveryDays} business days
                  </span>
                </Link>
              ))}
            </div>

            <h2 className="text-h2 font-heading text-heading mt-8 mb-4">City delivery pages</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 mb-8 not-prose">
              {Object.values(shippingCities).map((city) => (
                <Link
                  key={city.slug}
                  to={`/shipping-to/${city.slug}`}
                  className="block border border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] px-3 py-2 text-center transition-colors hover:border-[hsl(var(--after-hours-copper))] hover:text-[hsl(var(--after-hours-copper))]"
                >
                  <span className="text-sm font-medium">{city.name}</span>
                  <span className="block text-xs text-muted-foreground">{city.stateCode}</span>
                </Link>
              ))}
            </div>

            <h2 className="text-h2 font-heading text-heading mt-8 mb-4">Questions?</h2>
            <p className="text-foreground leading-relaxed">
              For any shipping inquiries, please contact us at{" "}
              <a href="mailto:hairpinns1@gmail.com" className="text-[hsl(var(--hp-ink))] underline decoration-[hsl(var(--after-hours-copper))] underline-offset-4 hover:text-[hsl(var(--after-hours-copper))]">
                hairpinns1@gmail.com
              </a>{" "}
              or call{" "}
              <a href={BUSINESS_NAP.phone.tel} className="text-[hsl(var(--hp-ink))] underline decoration-[hsl(var(--after-hours-copper))] underline-offset-4 hover:text-[hsl(var(--after-hours-copper))]">
                {BUSINESS_NAP.phone.display}
              </a>
              .
            </p>
          </div>
        </Section>
      </main>

      <Footer />
    </div>
  );
};

export default Shipping;
