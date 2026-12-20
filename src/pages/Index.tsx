import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import Header from "@/components/Header";
import HeroHome from "@/components/home/HeroHome";
import HeroSocialProofBar from "@/components/home/HeroSocialProofBar";
import PromotionFeature from "@/components/home/PromotionFeature";
import SeasonalShopEdit from "@/components/home/SeasonalShopEdit";
import HomeFaq from "@/components/home/HomeFaq";

import useScrollReveal from "@/hooks/useScrollReveal";
import SEOHead from "@/components/SEOHead";

const Footer = lazy(() => import("@/components/Footer"));
const StickyBookBar = lazy(() => import("@/components/home/StickyBookBar"));

// Below-fold sections (lazy-loaded for performance)
const ShopByConcern = lazy(() => import("@/components/home/ShopByConcern"));
const BestSellers = lazy(() => import("@/components/home/BestSellers"));
const BlogTrio = lazy(() => import("@/components/home/BlogTrio"));
const BookingBanner = lazy(() => import("@/components/home/BookingBanner"));
const JenaPromise = lazy(() => import("@/components/home/JenaPromise"));

import {
  generateOrganizationSchema,
  generateEnhancedLocalBusinessSchema,
  generateStoreSchema,
  generatePlaceSchema,
  generateWebPageSchema,
  generateAuthorSchema,
  generateWebSiteSchema,
  generateBlogItemListSchema,
  generateFAQPageSchema,
} from "@/lib/schema";
import { BUSINESS_NAP } from "@/config/businessConfig";
import DraftReviewNotice from "@/components/blog/DraftReviewNotice";
import { DECEMBER_DRAFT_ITEMS } from "@/content/decemberStockDraft";
import { homeFeaturedGuides } from "@/data/homeFeaturedGuides";
import { homeFaqs } from "@/data/homeFaqs";
import { getOGImage } from "@/lib/sitemap";

const isPrerenderOrHeadless = () => {
  if (typeof navigator === "undefined") return true;
  return /HairPinnsPrerender/i.test(navigator.userAgent || "");
};

const DeferredSection = ({
  children,
  fallback = null,
  className = "",
  rootMargin = "250px 0px",
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
  rootMargin?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(isPrerenderOrHeadless());

  useEffect(() => {
    if (isVisible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);

    // WebKit can miss an intersection when a programmatic or high-velocity
    // scroll crosses a very small deferred placeholder between frames. Keep
    // IntersectionObserver as the primary gate, but also reveal any section
    // whose trigger has already been reached or passed.
    const verticalMargin = Number.parseFloat(rootMargin) || 0;
    let scheduledFrame: number | null = null;
    let hasRevealed = false;
    const checkPosition = () => {
      scheduledFrame = null;
      if (!hasRevealed && node.getBoundingClientRect().top <= window.innerHeight + verticalMargin) {
        hasRevealed = true;
        setIsVisible(true);
      }
    };
    const revealIfReached = () => {
      if (hasRevealed || scheduledFrame !== null) return;
      scheduledFrame = window.requestAnimationFrame(checkPosition);
    };

    window.addEventListener("scroll", revealIfReached, { passive: true });
    revealIfReached();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealIfReached);
      if (scheduledFrame !== null) window.cancelAnimationFrame(scheduledFrame);
    };
  }, [isVisible, rootMargin]);

  return (
    <div
      ref={ref}
      className={`${isVisible ? "" : "min-h-px"} ${className}`.trim()}
    >
      {isVisible ? children : fallback}
    </div>
  );
};

const Index = () => {
  const mainRef = useScrollReveal();
  const organizationSchema = generateOrganizationSchema();
  const localBusinessSchema = generateEnhancedLocalBusinessSchema('https://hairpinns.com');
  const storeSchema = generateStoreSchema();
  const placeSchema = generatePlaceSchema();
  const authorSchema = generateAuthorSchema();
  const webSiteSchema = generateWebSiteSchema();

  const webPageSchema = generateWebPageSchema({
    name: "Hair Pinns - Hair Care by Jena",
    description: `Jena Pinn's one-on-one hair salon in Bangor, plus hair care shipped across Australia. Free shipping over $150. Book on Fresha or call ${BUSINESS_NAP.phone.display}.`,
    url: "https://hairpinns.com",
  });


  const popularGuidesSchema = generateBlogItemListSchema(
    homeFeaturedGuides.map((post) => ({
      name: post.title,
      url: `/blog/${post.slug}`,
    }))
  );
  const faqSchema = generateFAQPageSchema(homeFaqs);


  const schemas = useMemo(
    () => [
      webSiteSchema,
      organizationSchema,
      localBusinessSchema,
      storeSchema,
      placeSchema,
      webPageSchema,
      authorSchema,
      popularGuidesSchema,
      faqSchema,
    ],
    [
      webSiteSchema,
      organizationSchema,
      localBusinessSchema,
      storeSchema,
      placeSchema,
      webPageSchema,
      authorSchema,
      popularGuidesSchema,
      faqSchema,
    ]
  );

  return (
    <div className="min-h-screen bg-background font-sans">
      <SEOHead
        title="Hair Pinns | Hair Care by Jena | Free Shipping Over $150"
        description={`Jena Pinn's one-on-one hair salon in Bangor, plus hair care shipped across Australia. Free shipping over $150. Book on Fresha or call ${BUSINESS_NAP.phone.display}.`}
        canonical="https://hairpinns.com"
        ogImage={getOGImage('default')}
        ogType="website"
        schemaJson={schemas}
      />
      <Header />
      <DraftReviewNotice approver="Jena" items={DECEMBER_DRAFT_ITEMS} />
      <main id="main-content" tabIndex={-1} ref={mainRef as any}>

        {/* 1. Hero */}
        <HeroHome />

        {/* 2. Trust bar, 3 quiet signals, lots of air */}
        <HeroSocialProofBar />

        {/* 3. Time-boxed commerce offer; self-hides outside its configured window */}
        <PromotionFeature />

        {/* Jena’s December hero products, before general shop browsing. */}
        <SeasonalShopEdit />

        {/* 4. Shop by concern, fast intent routing before the product grid */}
        <DeferredSection
          rootMargin="0px"
          fallback={<div className="h-24" aria-hidden="true" />}
        >
          <Suspense fallback={null}>
            <ShopByConcern />
          </Suspense>
        </DeferredSection>

        {/* 4. Best Sellers, live Shopify inventory and quick add */}
        <DeferredSection
          className="reveal"
          fallback={
            <section
              className="bg-[hsl(var(--after-hours-paper))] py-16 sm:py-20 lg:py-28"
              aria-label="Loading Jena’s product shelf"
            >
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="border-t border-[hsl(var(--after-hours-plum)/0.18)] pt-6">
                  <p className="mb-5 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--hp-ink)/0.76)]">
                    02 / Jena’s shelf
                  </p>
                  <div className="h-12 w-3/4 max-w-xl animate-pulse bg-[hsl(var(--after-hours-plum)/0.1)]" />
                </div>
              </div>
            </section>
          }
        >
          <Suspense fallback={null}>
            <BestSellers />
          </Suspense>
        </DeferredSection>

        {/* 5. Product selection credibility */}
        <DeferredSection fallback={null}>
          <Suspense fallback={null}>
            <JenaPromise />
          </Suspense>
        </DeferredSection>

        {/* 6. Product advice and education */}
        <DeferredSection fallback={null}>
          <Suspense fallback={null}>
            <BlogTrio />
          </Suspense>
        </DeferredSection>

        {/* 7. Contained salon path, kept deliberately near the close */}
        <DeferredSection fallback={null}>
          <Suspense fallback={null}>
            <BookingBanner />
          </Suspense>
        </DeferredSection>

        {/* 8. Visible homepage FAQ, same source as FAQPage schema */}
        <HomeFaq />

      </main>
      <DeferredSection fallback={null}>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </DeferredSection>
      <Suspense fallback={null}>
        <StickyBookBar />
      </Suspense>
    </div>
  );
};

export default Index;
