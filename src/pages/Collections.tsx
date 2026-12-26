import { canonicalCommerceHref } from "@/lib/canonicalCommerceHref";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { BOOK_URL } from "@/config/bookingConfig";
import { BUSINESS_NAP } from "@/config/businessConfig";
import { collectionIndexSchema } from "@/lib/collectionIndexSchema";
import {
  KIDS_AND_ACCESSORIES,
  SHOP_BY_BRAND,
  SHOP_BY_HAIR_NEED,
  type CommerceDestination,
} from "@/config/commerceNavigation";
import DraftReviewNotice from "@/components/blog/DraftReviewNotice";
import { DECEMBER_DRAFT_ITEMS } from "@/content/decemberStockDraft";
import { generateBreadcrumbSchema, generateStoreSchema } from "@/lib/schema";
import { getOGImage } from "@/lib/sitemap";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import { useCollectionArtwork } from "@/hooks/useCollectionArtwork";
import ProductTypeFilterBar from "@/components/shop/ProductTypeFilterBar";

const collectionImageSizes = "(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw";
const collectionImageWidths = [360, 480, 640, 800];

const buildShopifySrcSet = (url: string, webp = false) =>
  collectionImageWidths
    .map((width) => `${webp ? shopifyImageWebp(url, width) : shopifyImage(url, width)} ${width}w`)
    .join(", ");

const DestinationCard = ({ destination }: { destination: CommerceDestination }) => (
  <li className="min-w-0">
    <Link
      to={canonicalCommerceHref(destination.href)}
      className="group block h-full border-t border-[hsl(var(--hp-lilac))] pt-3 text-[#1f1629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-4"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[hsl(var(--hp-lavender))]">
        <picture>
          <source type="image/webp" srcSet={buildShopifySrcSet(destination.image, true)} sizes={collectionImageSizes} />
          <img
            src={shopifyImage(destination.image, 800)}
            srcSet={buildShopifySrcSet(destination.image)}
            sizes={collectionImageSizes}
            alt={`${destination.name} hair care at Hair Pinns`}
            className="h-full w-full object-cover transition duration-slow group-hover:opacity-90"
            loading="lazy"
            decoding="async"
            width="800"
            height="600"
          />
        </picture>
      </div>
      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-xl leading-tight transition-colors group-hover:text-[hsl(var(--hp-purple))] sm:text-2xl">
            {destination.name}
          </h3>
          <ArrowRight className="mt-1 h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </div>
        <p className="mt-2 text-sm leading-6 text-[#1f1629]/70">{destination.description}</p>
      </div>
    </Link>
  </li>
);

const ShopBand = ({
  id,
  heading,
  description,
  destinations,
  artwork,
}: {
  id: string;
  heading: string;
  description: string;
  destinations: CommerceDestination[];
  artwork: Record<string, { url?: string } | undefined>;
}) => (
  <section className="border-b border-[hsl(var(--hp-lilac))] py-10 md:py-14" aria-labelledby={id}>
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <h2 id={id} className="font-heading text-3xl text-[#1f1629] md:text-4xl">
        {heading}
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#1f1629]/72">{description}</p>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {destinations.map((destination) => (
          <DestinationCard
            key={destination.handle}
            destination={{
              ...destination,
              image: destination.href.startsWith("/products/")
                ? destination.image
                : artwork[destination.handle]?.url || destination.image,
            }}
          />
        ))}
      </ul>
    </div>
  </section>
);

const Collections = () => {
  const handles = [...SHOP_BY_HAIR_NEED, ...SHOP_BY_BRAND, ...KIDS_AND_ACCESSORIES]
    .filter((destination) => destination.href.startsWith("/collections/"))
    .map((destination) => destination.handle);
  const { artwork, loading: artworkLoading } = useCollectionArtwork(handles);
  const schemas = [
    collectionIndexSchema(),
    generateStoreSchema(),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Shop", url: "https://hairpinns.com/collections" },
    ]),
  ];

  return (
    <div className="editorial-route min-h-screen bg-[#fbf8fc] text-[#1f1629]" data-collections-page="">
      <SEOHead
        title="Shop Hair Care by Goal, Brand or Kids Range | Hair Pinns"
        description="Shop Hair Pinns by hair goal, brand, or kids and accessories. Juuce, Pure, QIQI, Wet Brush and more, with Australia-wide shipping."
        canonical="https://hairpinns.com/collections"
        ogImage={getOGImage("collection")}
        ogType="website"
        schemaJson={schemas}
        prerenderReady={!artworkLoading}
      />

      <Header />
      <DraftReviewNotice approver="Jena" items={DECEMBER_DRAFT_ITEMS} />
      <div className="border-b border-[hsl(var(--hp-lilac))] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />
        </div>
      </div>

      <main id="main-content" tabIndex={-1}>
        <section className="border-b border-[hsl(var(--hp-lilac))] bg-white py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-sm font-semibold tracking-[0.04em] text-[hsl(var(--hp-purple))]">Shop Hair Pinns</p>
            <h1 className="mt-4 max-w-[14ch] font-heading text-[clamp(2.5rem,6vw,4.8rem)] leading-[0.96] tracking-[-0.03em]">
              Find your hair care.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#1f1629]/80">
              Start with a hair goal, a brand Jena stocks, or the kids and accessories shelf. Product type sits on each collection as a filter.
            </p>
          </div>
        </section>

        <ProductTypeFilterBar />

        <ShopBand
          id="shop-by-hair-goal"
          heading="Shop by Hair Goal"
          description="Seven clear paths for frizz, heat, blonde, fine hair, curls, scalp, and colour."
          destinations={SHOP_BY_HAIR_NEED}
          artwork={artwork}
        />
        <ShopBand
          id="shop-by-brand"
          heading="Shop by Brand"
          description="Juuce, Pure, QIQI, Aromaganic, Wet Brush, Brushworx, Silver Bullet, and Island Vibes."
          destinations={SHOP_BY_BRAND}
          artwork={artwork}
        />
        <ShopBand
          id="shop-kids-accessories"
          heading="Kids & Accessories"
          description="Poppet Locks, The Perfect Pony, hair accessories, and kids gifts."
          destinations={KIDS_AND_ACCESSORIES}
          artwork={artwork}
        />

        <section className="bg-white py-14 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_30rem] lg:items-end lg:gap-16 lg:px-8">
            <div>
              <p className="text-sm font-semibold text-[hsl(var(--hp-purple))]">Need a second opinion?</p>
              <h2 className="mt-4 max-w-[14ch] font-heading text-4xl leading-[0.98] md:text-5xl">Not sure what is right for your hair?</h2>
            </div>
            <div className="border-t border-[hsl(var(--hp-lilac))] pt-5">
              <p className="text-base leading-7 text-[#1f1629]/74">Send Jena your product question or call for personalised advice.</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Button variant="default" size="lg" asChild className="min-h-11 w-full rounded-full bg-[hsl(var(--hp-purple))] px-8 text-white sm:w-auto">
                  <Link to="/contact">Ask Jena</Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="min-h-11 w-full rounded-full border-[hsl(var(--hp-purple))] px-8 sm:w-auto">
                  <a href={BUSINESS_NAP.phone.tel}>Call Jena now</a>
                </Button>
                <a href={BOOK_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-4">Or book direct</a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Collections;
