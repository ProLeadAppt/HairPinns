import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import Header from "@/components/Header";
import HeroHome from "@/components/home/HeroHome";
import HeroSocialProofBar from "@/components/home/HeroSocialProofBar";
import PromotionFeature from "@/components/home/PromotionFeature";
import BoxingDaySale from "@/components/home/BoxingDaySale";
import HomeFaq from "@/components/home/HomeFaq";
import {
  BestSellersSkeleton,
  BlogTrioSkeleton,
  BookingBannerSkeleton,
  FooterSkeleton,
  JenaPromiseSkeleton,
  ShopByConcernSkeleton,
} from "@/components/home/HomeSectionSkeletons";

import useScrollReveal from "@/hooks/useScrollReveal";
import SEOHead from "@/components/SEOHead";

const Footer = lazy(() => import("@/components/Footer"));
const StickyBookBar = lazy(() => import("@/components/home/StickyBookBar"));

// Below-fold sections (lazy-loaded for performance)
const ShopByConcern = lazy(() => import("@/components/home/ShopByConcern"));
const BestSellers = lazy(() => import("@/components/home/BestSellers"));
const BlogTrio = lazy(() => import("@/components/home/BlogTrio"));
const StraightUpSpotlight = lazy(() => import("@/components/home/StraightUpSpotlight"));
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
  reserveClassName = "",
  rootMargin = "250px 0px",
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
  reserveClassName?: string;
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
      className={`${isVisible ? "" : reserveClassName || "min-h-px"} ${className}`.trim()}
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
    description: `Bangor hairdresser and Sutherland Shire hair salon with Jena. One-on-one colour, blonding, smoothing and cuts. Book online or call ${BUSINESS_NAP.phone.display}.`,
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
    <div className="min-h-screen bg-background font-sans" data-home-page="">
      <SEOHead
        title="Bangor Hairdresser | Sutherland Shire Salon | Hair Pinns"
        description={`Bangor hairdresser and Sutherland Shire hair salon with Jena. One-on-one colour, blonding, smoothing and cuts. Book online or call ${BUSINESS_NAP.phone.display}.`}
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

        {/* Boxing Day sale, before general shop browsing. */}
        <BoxingDaySale />

        {/* 4. Shop by concern, fast intent routing before the product grid */}
        <DeferredSection
          rootMargin="0px"
          reserveClassName="min-h-[78rem] min-[390px]:min-h-[74rem] lg:min-h-[80.1875rem]"
          fallback={<ShopByConcernSkeleton />}
        >
          <Suspense fallback={<ShopByConcernSkeleton />}>
            <ShopByConcern />
          </Suspense>
        </DeferredSection>

        {/* 4. Best Sellers, live Shopify inventory and quick add */}
        <DeferredSection
          className="reveal"
          reserveClassName="min-h-[90.8125rem] min-[390px]:min-h-[97.375rem] lg:min-h-[105.875rem]"
          fallback={<BestSellersSkeleton />}
        >
          <Suspense fallback={<BestSellersSkeleton />}>
            <BestSellers />
          </Suspense>
        </DeferredSection>

        {/* 5. Product advice and education, moved up so Jena's guides are seen */}
        <DeferredSection
          reserveClassName="min-h-[96rem] min-[390px]:min-h-[91.5625rem] lg:min-h-[76.875rem]"
          fallback={<BlogTrioSkeleton />}
        >
          <Suspense fallback={<BlogTrioSkeleton />}>
            <BlogTrio />
          </Suspense>
        </DeferredSection>

        {/* 6. Straight Up Smoothing spotlight */}
        <DeferredSection
          reserveClassName="min-h-[52rem] min-[390px]:min-h-[50rem] lg:min-h-[38rem]"
          fallback={<div className="min-h-[38rem] bg-[hsl(var(--hp-lavender))]" aria-hidden="true" />}
        >
          <Suspense fallback={<div className="min-h-[38rem] bg-[hsl(var(--hp-lavender))]" aria-hidden="true" />}>
            <StraightUpSpotlight />
          </Suspense>
        </DeferredSection>

        {/* 7. Product selection credibility */}
        <DeferredSection
          reserveClassName="min-h-[94.625rem] min-[390px]:min-h-[92.6875rem] lg:min-h-[71rem]"
          fallback={<JenaPromiseSkeleton />}
        >
          <Suspense fallback={<JenaPromiseSkeleton />}>
            <JenaPromise />
          </Suspense>
        </DeferredSection>

        {/* 7. Contained salon path, kept deliberately near the close */}
        <DeferredSection
          reserveClassName="min-h-[65.875rem] min-[390px]:min-h-[66.6875rem] lg:min-h-[62.5625rem]"
          fallback={<BookingBannerSkeleton />}
        >
          <Suspense fallback={<BookingBannerSkeleton />}>
            <BookingBanner />
          </Suspense>
        </DeferredSection>

        {/* 8. Visible homepage FAQ, same source as FAQPage schema */}
        <HomeFaq />

      </main>
      <DeferredSection
        reserveClassName="min-h-[141.875rem] min-[390px]:min-h-[136.0625rem] lg:min-h-[74.75rem]"
        fallback={<FooterSkeleton />}
      >
        <Suspense fallback={<FooterSkeleton />}>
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
