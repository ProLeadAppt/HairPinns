import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useQuickAddToCart } from "@/hooks/useQuickAddToCart";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import useViewportImageGate from "@/hooks/useViewportImageGate";
import { mapCollectionProduct } from "@/lib/collectionProduct";

const SAMPLE_SIZE = /\b(?:sample|travel|trial|mini|25\s*ml)\b/i;

const FALLBACK_PICKS = [
  {
    id: "fallback-mask",
    title: "Juuce Super Soft Hydration Moisture Mask",
    slug: "juuce-super-soft-hydration-moisture-mask",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-057.jpg?v=1744178135",
    price: 41.95,
    currency: "AUD",
    tag: "Salon favourite",
    availableForSale: true,
    variantId: "gid://shopify/ProductVariant/45390573699253",
  },
  {
    id: "fallback-radiant",
    title: "Juuce Radiant Colour Shampoo",
    slug: "juuce-radiant-colour-shampoo",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-013.jpg?v=1744178584",
    price: 31.95,
    currency: "AUD",
    tag: "Best for coloured hair",
    availableForSale: true,
    variantId: "gid://shopify/ProductVariant/45170332041397",
  },
  {
    id: "fallback-serum",
    title: "Juuce Botanic Oil Serum",
    slug: "juuce-botanic-oil-serum",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-050.jpg?v=1744178399",
    price: 37.95,
    currency: "AUD",
    tag: "Salon favourite",
    availableForSale: true,
    variantId: "gid://shopify/ProductVariant/45170331222197",
  },
  {
    id: "fallback-heat",
    title: "Juuce Heat Shield",
    slug: "juuce-heat-shield",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-065.jpg?v=1744179166",
    price: 33.95,
    currency: "AUD",
    tag: "Best for heat",
    availableForSale: true,
    variantId: "gid://shopify/ProductVariant/45170331549877",
  },
] as const;

const homepageShelfCard = (product: any) => {
  const card = mapCollectionProduct(product);
  const variants = (product?.variants?.edges || [])
    .map((edge: any) => edge?.node)
    .filter((variant: any) => variant?.id && variant?.availableForSale);
  const fullSize = variants.filter((variant: any) => !SAMPLE_SIZE.test(String(variant.title || "")));

  if (card.hasMultipleVariants && fullSize.length === 1) {
    const chosen = fullSize[0];
    const price = Number.parseFloat(String(chosen.price?.amount ?? card.price));
    return {
      ...card,
      slug: card.handle,
      price: Number.isFinite(price) ? price : card.price,
      variantId: chosen.id,
      hasMultipleVariants: false,
      availableForSale: true,
      tag: benefitTag(card.title),
    };
  }

  return { ...card, slug: card.handle, variantId: card.quickAddVariantId, tag: benefitTag(card.title) };
};

const benefitTag = (title: string) => {
  const value = title.toLowerCase();
  if (value.includes("frizz") || value.includes("smooth")) return "Best for frizz";
  if (value.includes("blonde") || value.includes("colour") || value.includes("bond")) return "Best for coloured hair";
  if (value.includes("heat") || value.includes("shield")) return "Best for heat";
  if (value.includes("brush") || value.includes("detangl")) return "Best for detangling";
  return "Salon favourite";
};

const BestSellers = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { targetRef: sectionRef, imagesEnabled } = useViewportImageGate<HTMLElement>();

  useEffect(() => {
    let isMounted = true;

    const fetchBestSellers = async () => {
      try {
        const shopifyModule = await import("@/lib/shopify");
        const { getCollectionByHandle, getProductByHandle } = shopifyModule;
        const { HOMEPAGE_PICKS_COLLECTION_HANDLE, BEST_SELLERS_PRODUCT_HANDLES } = await import("@/config/featuredProducts");

        let productList: any[] = [];
        const collection = await getCollectionByHandle(HOMEPAGE_PICKS_COLLECTION_HANDLE);
        if (collection) {
          productList = (collection.products?.edges || []).map((edge: any) => edge.node).filter((p: any) => p?.handle).slice(0, 4);
        } else {
          const results = await Promise.allSettled(BEST_SELLERS_PRODUCT_HANDLES.slice(0, 4).map(getProductByHandle));
          productList = results.flatMap((result) => (result.status === "fulfilled" && result.value?.handle ? [result.value] : []));
        }

        if (!isMounted) return;
        setProducts(productList.map((product: any) => homepageShelfCard(product)));
      } catch (error) {
        console.error("Failed to fetch best sellers:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchBestSellers();
    return () => {
      isMounted = false;
    };
  }, []);

  const validProducts = (products.length > 0 ? products : FALLBACK_PICKS).filter(
    (product) => product.slug && typeof product.slug === "string",
  );

  return (
    <section
      ref={sectionRef}
      className="bg-white py-14 sm:py-16 lg:py-20"
      aria-labelledby="popular-picks-title"
      aria-busy={loading}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 max-w-2xl">
          <h2
            id="popular-picks-title"
            className="font-heading text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#1f1629]"
          >
            From Jena&apos;s chair
          </h2>
          <p className="mt-4 text-base leading-[1.55] text-[#1f1629]/80">
            Bestsellers clients ask for after the appointment, packed from the Bangor salon.
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {validProducts.slice(0, 4).map((product) => (
            <ProductCard key={product.id || product.slug} product={product} imagesEnabled={imagesEnabled} />
          ))}
        </div>

        <div hidden data-home-product-videos="" />

        <div className="mt-8">
          <Link to="/collections" className="inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline">
            Shop all products
          </Link>
        </div>
      </div>
    </section>
  );
};

const ProductCard = ({ product, imagesEnabled }: { product: any; imagesEnabled: boolean }) => {
  const { addToCart, busy } = useQuickAddToCart();
  const canQuickAdd = Boolean(product.availableForSale && product.variantId && !busy);
  const priceText = formatPrice(product.price, product.currency || "AUD");

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-[1.25rem] bg-[hsl(var(--hp-lavender))]">
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--hp-purple))]"
      >
        <picture className="block h-full w-full">
          <source
            type="image/webp"
            srcSet={imagesEnabled ? [480, 800].map((width) => `${shopifyImageWebp(product.image, width)} ${width}w`).join(", ") : undefined}
            sizes="(max-width: 1023px) 50vw, 30vw"
          />
          <img
            src={imagesEnabled ? shopifyImage(product.image, 800) : undefined}
            alt={product.title}
            className="h-full w-full object-contain p-3 sm:p-5"
            loading="lazy"
            decoding="async"
            width="600"
            height="600"
            data-image-pending={imagesEnabled ? undefined : "true"}
          />
        </picture>
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-xs font-semibold text-[hsl(var(--hp-purple))]">{product.tag || benefitTag(product.title)}</p>
        <h3 className="mt-2 font-heading text-sm font-semibold leading-tight text-[#1f1629] sm:text-lg">
          <Link to={`/products/${product.slug}`} className="text-[#1f1629] hover:text-[hsl(var(--hp-purple))]">
            {product.title}
          </Link>
        </h3>
        {priceText ? (
          <p className="mt-2 text-sm font-semibold tabular-nums text-[#1f1629]">{priceText}</p>
        ) : null}
        <div className="mt-auto pt-4">
          {product.hasMultipleVariants ? (
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-3 text-xs font-semibold text-white sm:text-sm"
            >
              View product
            </Link>
          ) : canQuickAdd ? (
            <button
              type="button"
              onClick={() =>
                addToCart({
                  variantId: product.variantId,
                  productId: product.id,
                  title: product.title,
                  price: product.price,
                  currency: product.currency,
                })
              }
              disabled={busy}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[hsl(var(--hp-purple))] px-3 text-xs font-semibold text-white disabled:opacity-50 sm:text-sm"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
              {busy ? "Adding" : "Add to cart"}
              <span className="sr-only"> {product.title}</span>
            </button>
          ) : (
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-[hsl(var(--hp-purple))] px-3 text-xs font-semibold text-[#1f1629] sm:text-sm"
            >
              View product
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default BestSellers;
