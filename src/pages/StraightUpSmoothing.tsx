import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import SEOHead from "@/components/SEOHead";
import BeforeAfterSlider from "@/components/smoothing/BeforeAfterSlider";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import { BUSINESS_NAP } from "@/config/businessConfig";
import {
  STRAIGHT_UP_HUB_URL,
  straightUpAftercareTips,
  straightUpChairSteps,
  straightUpHomeCare,
  straightUpHubFaqs,
  straightUpHubSummary,
  straightUpPricingTiers,
} from "@/data/straightUpHub";
import {
  generateBreadcrumbSchema,
  generateEnhancedServiceSchema,
  generateFAQPageSchema,
  generateWebPageSchema,
} from "@/lib/schema";
import { getOGImage } from "@/lib/sitemap";
import beforePhoto from "@/assets/blog/straight-up-before-1200.webp";
import afterPhoto from "@/assets/blog/straight-up-after-1200.webp";

const StraightUpSmoothing = () => {
  const schemas = [
    generateWebPageSchema({
      name: "Straight Up QIQI Smoothing in Bangor, Sutherland Shire",
      description: straightUpHubSummary,
      url: STRAIGHT_UP_HUB_URL,
    }),
    generateEnhancedServiceSchema({
      name: "Straight Up QIQI Smoothing",
      description: straightUpHubSummary,
      url: STRAIGHT_UP_HUB_URL,
      price: "289",
      priceCurrency: "AUD",
    }),
    generateFAQPageSchema([...straightUpHubFaqs]),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Straight Up Smoothing", url: STRAIGHT_UP_HUB_URL },
    ]),
  ];

  return (
    <div className="editorial-route min-h-screen bg-[#fbf8fc] text-[#1f1629]" data-qiqi-hub-page="">
      <SEOHead
        title="Straight Up QIQI Smoothing in Bangor | Hair Pinns"
        description={straightUpHubSummary}
        canonical={STRAIGHT_UP_HUB_URL}
        ogImage={getOGImage("default")}
        ogType="website"
        hrefLang="en-AU"
        schemaJson={schemas}
      />
      <Header />
      <div className="border-b border-[hsl(var(--hp-lilac))] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Straight Up Smoothing" }]} />
        </div>
      </div>

      <main id="main-content" tabIndex={-1}>
        <section className="border-b border-[hsl(var(--hp-lilac))] bg-white py-12 sm:py-16 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:px-8">
            <div>
              <p className="text-sm font-semibold tracking-[0.04em] text-[hsl(var(--hp-purple))]">
                Hair Pinns, Bangor
              </p>
              <h1 className="mt-4 max-w-[16ch] font-heading text-[clamp(2.4rem,6vw,4.6rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
                Straight Up QIQI Smoothing in Bangor, Sutherland Shire
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-[1.6] text-[#1f1629]/88">
                {straightUpHubSummary}
              </p>
              <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-2 text-sm tabular-nums">
                <li>Teens from A$289</li>
                <li aria-hidden="true">·</li>
                <li>Mid Length A$339</li>
                <li aria-hidden="true">·</li>
                <li>Long A$362</li>
                <li aria-hidden="true">·</li>
                <li>About 2 hours 20 minutes</li>
                <li aria-hidden="true">·</li>
                <li>Grows out cleanly with no harsh regrowth line</li>
              </ul>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <a
                  href={BOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackBookingClick("qiqi_hub_hero", window.location.pathname)}
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white hover:bg-[hsl(var(--brand-600))]"
                >
                  Book on Fresha
                </a>
                <Link
                  to="/collections/qiqi"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border border-[hsl(var(--hp-purple))] px-6 text-sm font-semibold hover:bg-[hsl(var(--hp-lavender))]"
                >
                  Shop QIQI home care
                </Link>
              </div>
            </div>
            <BeforeAfterSlider
              beforeSrc={beforePhoto}
              afterSrc={afterPhoto}
              beforeAlt="Long brunette hair from behind before a Straight Up smoothing treatment at Hair Pinns, with frizz and wave visible"
              afterAlt="The same long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy"
              beforeWidth={1000}
              beforeHeight={1333}
              afterWidth={1000}
              afterHeight={886}
            />
          </div>
        </section>

        <section className="py-14 sm:py-16" aria-labelledby="straight-up-prices">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="straight-up-prices" className="font-heading text-3xl sm:text-4xl">
              Straight Up prices
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[#1f1629]/80">
              Choose the listing that matches length. Each visit is 2h 20min, and Straight Up grows out cleanly with no harsh regrowth line.
            </p>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {straightUpPricingTiers.map((tier) => (
                <li key={tier.name} className="border border-[hsl(var(--hp-lilac))] bg-white p-6">
                  <h3 className="font-heading text-2xl">{tier.name}</h3>
                  <p className="mt-3 font-heading text-3xl tabular-nums text-[hsl(var(--hp-purple))]">{tier.price}</p>
                  <p className="mt-3 text-sm leading-6 text-[#1f1629]/78">{tier.detail}</p>
                  <Link
                    to={tier.href}
                    className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
                  >
                    See {tier.name} details
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-y border-[hsl(var(--hp-lilac))] bg-white py-14 sm:py-16" aria-labelledby="jena-chair">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 id="jena-chair" className="font-heading text-3xl sm:text-4xl">
              What happens in Jena&apos;s chair
            </h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-2">
              {straightUpChairSteps.map((step) => (
                <li key={step.title} className="border-t border-[hsl(var(--hp-lilac))] pt-4">
                  <h3 className="font-heading text-2xl">{step.title}</h3>
                  <p className="mt-3 text-base leading-7 text-[#1f1629]/82">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="py-14 sm:py-16" aria-labelledby="straight-up-aftercare">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <h2 id="straight-up-aftercare" className="font-heading text-3xl sm:text-4xl">
                Aftercare tips
              </h2>
              <ul className="mt-6 space-y-3 text-base leading-7">
                {straightUpAftercareTips.map((tip) => (
                  <li key={tip} className="border-t border-[hsl(var(--hp-lilac))] pt-3">
                    {tip}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm leading-6 text-[#1f1629]/78">
                Read the{" "}
                <Link to="/blog/truth-about-shampoo-after-straight-up-treatment" className="font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline">
                  shampoo after Straight Up guide
                </Link>{" "}
                and the{" "}
                <Link to="/blog/whats-a-straight-up-smoothing-treatment" className="font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline">
                  Straight Up explainer
                </Link>
                .
              </p>
            </div>
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl">QIQI home care</h2>
              <ul className="mt-6 space-y-4">
                {straightUpHomeCare.map((product) => (
                  <li key={product.href} className="border-t border-[hsl(var(--hp-lilac))] pt-3">
                    <Link to={product.href} className="font-heading text-xl text-[hsl(var(--hp-purple))] hover:underline">
                      {product.name}
                    </Link>
                    <p className="mt-1 text-sm leading-6 text-[#1f1629]/78">{product.reason}</p>
                  </li>
                ))}
              </ul>
              <Link
                to="/collections/qiqi"
                className="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
              >
                Shop the full QIQI range
              </Link>
            </div>
          </div>
        </section>

        <section className="border-y border-[hsl(var(--hp-lilac))] bg-white py-14 sm:py-16" aria-labelledby="straight-up-faq">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 id="straight-up-faq" className="font-heading text-3xl sm:text-4xl">
              Straight Up questions
            </h2>
            <div className="mt-8">
              {straightUpHubFaqs.map((faq) => (
                <details key={faq.question} className="border-b border-[hsl(var(--hp-lilac))] py-3">
                  <summary className="min-h-11 cursor-pointer font-heading text-xl">{faq.question}</summary>
                  <p className="mb-3 mt-3 text-base leading-7 text-[#1f1629]/82">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="py-14 sm:py-16">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
            <div>
              <h2 className="max-w-[16ch] font-heading text-3xl sm:text-4xl">Book Straight Up with Jena</h2>
              <p className="mt-3 max-w-xl text-base leading-7 text-[#1f1629]/80">
                Hair Pinns is appointment only at {BUSINESS_NAP.address.street}, Bangor. Book on Fresha, or call {BUSINESS_NAP.phone.display}.
              </p>
            </div>
            <a
              href={BOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackBookingClick("qiqi_hub_close", window.location.pathname)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white hover:bg-[hsl(var(--brand-600))]"
            >
              Book on Fresha
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default StraightUpSmoothing;
