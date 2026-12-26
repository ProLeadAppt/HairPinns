import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import Header from "@/components/Header";
import HeroHome from "@/components/home/HeroHome";
import HeroSocialProofBar from "@/components/home/HeroSocialProofBar";
import BoxingDaySale from "@/components/home/BoxingDaySale";
import HomeFaq from "@/components/home/HomeFaq";
import StraightUpShowcase from "@/components/home/StraightUpShowcase";
import ReviewProofWall from "@/components/home/ReviewProofWall";
import AskJenaHub from "@/components/home/AskJenaHub";
import {
  BestSellersSkeleton,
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
    name: "Salon Hair Care and QIQI Smoothing in Bangor | Hair Pinns",
    description: "Hair Pinns is Jena Pinn's one-on-one hair salon in Bangor and online store for salon-tested Juuce, Pure Organic, QIQI, and Wet Brush hair care, shipped Australia-wide.",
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
        title="Salon Hair Care & QIQI Smoothing in Bangor | Hair Pinns"
        description="Hair Pinns is Jena Pinn's one-on-one hair salon in Bangor and online store for salon-tested Juuce, Pure Organic, QIQI, and Wet Brush hair care, shipped Australia-wide."
        canonical="https://hairpinns.com"
        ogImage={getOGImage('default')}
        ogType="website"
        schemaJson={schemas}
      />
      <Header />
      <DraftReviewNotice approver="Jena" items={DECEMBER_DRAFT_ITEMS} />
      <main id="main-content" tabIndex={-1} ref={mainRef as any} className="bg-[#fbf8fc] text-[#1f1629]">

        <HeroHome />
        <HeroSocialProofBar />

        <DeferredSection
          rootMargin="0px"
          reserveClassName="min-h-[62.0625rem] min-[390px]:min-h-[56.625rem] lg:min-h-[48rem]"
          fallback={<ShopByConcernSkeleton />}
        >
          <Suspense fallback={<ShopByConcernSkeleton />}>
            <ShopByConcern />
          </Suspense>
        </DeferredSection>

        <BoxingDaySale />
        <StraightUpShowcase />

        <DeferredSection
          className="reveal"
          reserveClassName="min-h-[48rem] min-[390px]:min-h-[52rem] lg:min-h-[42rem]"
          fallback={<BestSellersSkeleton />}
        >
          <Suspense fallback={<BestSellersSkeleton />}>
            <BestSellers />
          </Suspense>
        </DeferredSection>

        <ReviewProofWall />
        <AskJenaHub />

        <DeferredSection
          reserveClassName="min-h-[42rem] min-[390px]:min-h-[40rem] lg:min-h-[36rem]"
          fallback={<JenaPromiseSkeleton />}
        >
          <Suspense fallback={<JenaPromiseSkeleton />}>
            <JenaPromise />
          </Suspense>
        </DeferredSection>

        <DeferredSection
          reserveClassName="min-h-[42rem] min-[390px]:min-h-[40rem] lg:min-h-[36rem]"
          fallback={<BookingBannerSkeleton />}
        >
          <Suspense fallback={<BookingBannerSkeleton />}>
            <BookingBanner />
          </Suspense>
        </DeferredSection>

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
