import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Link, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ShoppingBag, ExternalLink } from "lucide-react";
import { getCollectionByHandle, getProductByHandle, getProductUrl, storeUrl } from "@/lib/shopify";
import { notify } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// ExitIntentModal removed

import QuickViewModal from "@/components/product/QuickViewModal";
import { formatPrice } from "@/lib/utils";
import { getOGImage } from "@/lib/sitemap";
import { buildMetaDescription } from "@/lib/metadata";
import { generateCollectionPageSchema, generateBreadcrumbSchema, generateFAQPageSchema, generateWebPageSchema } from "@/lib/schema";
import { getCollectionFAQs } from "@/data/collectionFAQs";
import SEOHead from "@/components/SEOHead";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import RelatedContent from "@/components/RelatedContent";
import { topicsForCollection } from "@/data/topicMap";
import { mapCollectionProduct } from "@/lib/collectionProduct";
import { addCartLinesAndTrack } from "@/lib/confirmedCartAdd";
import KidsGiftPackBuilder from "@/components/shop/KidsGiftPackBuilder";
import KidsGiftCollectionCard from "@/components/shop/KidsGiftCollectionCard";
import { DIY_KIDS_GIFTS } from "@/config/commerceNavigation";
import { useCollectionArtwork } from "@/hooks/useCollectionArtwork";
import ProductTypeFilterBar from "@/components/shop/ProductTypeFilterBar";
import { extraCollectionProductHandles } from "@/lib/productLinkPriority";

const CollectionDetail = () => {
  const { slug } = useParams(); // Route uses :slug, not :handle
  const handle = slug; // But we'll use "handle" internally for clarity
  const isGiftCollection = handle === "haircare-bundles-gift-sets";
  const { artwork: giftArtwork, loading: giftArtworkLoading } = useCollectionArtwork(isGiftCollection ? [DIY_KIDS_GIFTS.handle] : []);

  const [priceRange, setPriceRange] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("default");
  const [collection, setCollection] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const [quickViewHandle, setQuickViewHandle] = useState<string | null>(null);

  const collectionTitle = collection?.title || "Collection";
  const islandVibes = handle === "island-vibes-tanning";
  const collectionDescription = islandVibes
    ? "Shop Island Vibes tanning at Hair Pinns: self-tanning foam in Soft Natural Glow and Deep Banging Bronze, application mitts and blending tools, tan remover and beach bags. Compare sizes, shades, current prices and availability on each product page."
    : collection?.description?.trim() || "";
  const collectionIntroduction = collectionDescription;

  // Track GA4 view_item_list when collection loads
  useEffect(() => {
    if (collectionTitle && collectionTitle !== "Collection" && typeof window.gtag === 'function') {
      window.gtag('event', 'view_item_list', { item_list_name: collectionTitle });
    }
  }, [collectionTitle]);

  // Fetch collection from Shopify with timeout
  useEffect(() => {
    let isMounted = true;
    let timeoutId: NodeJS.Timeout;
    
    const fetchCollection = async () => {
      if (!handle) return;
      
      setLoading(true);
      
      try {
        console.log("🔍 Fetching", handle, "collection...");
        // Versioned so cards cached before variant-count safety was introduced
        // can never expose an arbitrary quick-add action.
        const cacheKey = `hp_col_v3_${handle}`;
        // Gift choices depend on current Shopify variant availability. Do not
        // present a previous session's choices as current stock.
        const inventorySensitive = handle === "diy-kids-gift-packs";
        const cached = inventorySensitive ? null : sessionStorage.getItem(cacheKey);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (parsed && parsed.collection && parsed.products) {
              setCollection(parsed.collection);
              setProducts(parsed.products);
              setLoading(false);
            }
          } catch (e) {
            console.error("Cache parsing error", e);
          }
        }
        
        // 8s timeout wrapper
        const fetchPromise = getCollectionByHandle(handle);
        const timeoutPromise = new Promise((_, reject) => {
          timeoutId = setTimeout(() => reject(new Error("Request timeout")), 8000);
        });
        
        const collectionData = await Promise.race([fetchPromise, timeoutPromise]) as any;
        clearTimeout(timeoutId);
        
        console.log("✅ Collection fetched:", collectionData);
        
        if (!isMounted) {
          console.log("⚠️ Component unmounted, skipping state update");
          return;
        }
        
        // Check if collection exists and has products
        const productEdges = collectionData?.products?.edges || [];
        if (!collectionData || productEdges.length === 0) {
          console.warn("Collection fallback", { handle });
          // If we have cached data, don't overwrite with null
          if (!cached) {
            setCollection(null);
            setProducts([]);
            setLoading(false);
          }
          return;
        }
        
        setCollection(collectionData);
        
        // Map Shopify products to our format
        const mappedProducts = productEdges.map((edge: any) => mapCollectionProduct(edge.node));
        const presentHandles = new Set(mappedProducts.map((product: { handle?: string }) => product.handle));
        const extraHandles = extraCollectionProductHandles(handle).filter((extraHandle) => !presentHandles.has(extraHandle));
        const extraProducts = extraHandles.length > 0
          ? (await Promise.all(extraHandles.map((extraHandle) => getProductByHandle(extraHandle))))
              .filter(Boolean)
              .map((product: any) => mapCollectionProduct(product))
          : [];
        const nextProducts = [...mappedProducts, ...extraProducts];
        
        console.log("✅ Mapped products:", nextProducts.length);
        setProducts(nextProducts);
        
        if (!inventorySensitive) {
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify({
              collection: collectionData,
              products: nextProducts
            }));
          } catch (e) {
            console.warn("Could not cache collection details", e);
          }
        }
        
      } catch (error: any) {
        console.warn("Collection fallback", { handle });
        console.error("❌ Failed to fetch collection:", error);
        
        if (isMounted) {
          setCollection(null);
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          console.log("✅ Setting loading to false");
          setLoading(false);
        }
      }
    };

    fetchCollection();
    
    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
      console.log("🧹 CollectionDetail cleanup");
    };
  }, [handle]);

  // Handle add to bag - use server-side Edge Function
  const handleAddToBag = async (productHandle: string, variantId: string) => {
    if (!variantId) {
      notify.error("Product variant unavailable. Please try again.");
      return;
    }

    setAddingToCart(productHandle);
    
    try {
      const product = products.find((entry) => entry.handle === productHandle);
      const cart = await addCartLinesAndTrack(
        [{ merchandiseId: variantId, quantity: 1 }],
        product
          ? [{
              product_id: product.id,
              title: product.title,
              variant_id: variantId,
              price: product.price,
              currency: product.currency || "AUD",
              quantity: 1,
            }]
          : [],
      );
      window.dispatchEvent(new CustomEvent("hp:openMiniCart", { detail: { cart, cartId: cart.id } }));
      notify.success("Added to bag!");
    } catch (error: any) {
      console.error("Add to bag failed:", error);
      notify.error("We couldn't add this to your bag. Please try again or contact us.");
      
      // Fallback: redirect to product page on hairpinns.com after 2s
      setTimeout(() => {
        window.location.href = getProductUrl(productHandle);
      }, 2000);
    } finally {
      setAddingToCart(null);
    }
  };

  // Filter and sort logic (exclude products with invalid handles to prevent broken links)
  const filteredProducts = products
    .filter((p) => p?.handle && typeof p.handle === "string" && p.handle.length > 0)
    .filter((p) => {
      if (priceRange === "all") return true;
      if (priceRange === "under-80") return p.price < 80;
      if (priceRange === "80-90") return p.price >= 80 && p.price <= 90;
      if (priceRange === "over-90") return p.price > 90;
      return true;
    });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price-low") return a.price - b.price;
    if (sortBy === "price-high") return b.price - a.price;
    if (sortBy === "name-asc") return a.title.localeCompare(b.title);
    if (sortBy === "name-desc") return b.title.localeCompare(a.title);

    return 0;
  });

  // Responsive image candidates below avoid preloading full-size Shopify originals.

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        
        {/* Skeleton Loader */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Skeleton className="h-4 w-48 mb-8" />
          
          <div className="mb-8 border-y border-[hsl(var(--after-hours-plum)/0.16)] bg-[hsl(var(--after-hours-cream))] py-12">
            <Skeleton className="h-12 w-3/4 mb-4" />
            <Skeleton className="h-6 w-full max-w-3xl" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="overflow-hidden border border-[hsl(var(--after-hours-plum)/0.16)] bg-[hsl(var(--after-hours-paper))]">
                <Skeleton className="aspect-square w-full" />
                <div className="p-6 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-8 w-24" />
                  <div className="flex gap-2">
                    <Skeleton className="h-9 flex-1" />
                    <Skeleton className="h-9 flex-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <Footer />
      </div>
    );
  }

  // Fallback if collection doesn't exist or has no products
  if (!collection || products.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead
          title="Collection Temporarily Unavailable | Hair Pinns"
          description="This Hair Pinns collection is temporarily unavailable. Browse all salon-selected hair care collections or try again shortly."
          canonical={`https://hairpinns.com/collections/${handle}`}
          ogImage={getOGImage('collection')}
          noIndex
        />
        <Header />
        <div className="flex items-center justify-center min-h-[60vh] px-4">
          <div className="text-center max-w-lg">
            <h2 className="text-3xl font-bold text-heading mb-4">Collection Unavailable</h2>
            <p className="text-lg text-muted-foreground mb-8">
              We couldn't load this collection right now. It may have been moved or temporarily unavailable.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild variant="primary" size="lg">
                <Link to="/collections">Browse All Collections</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a 
                  href={`${storeUrl}/collections`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2"
                >
                  View on Shopify
                  <ExternalLink className="w-4 h-4" />
                </a>
              </Button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "https://hairpinns.com/" },
    { name: "Collections", url: "https://hairpinns.com/collections" },
    { name: collectionTitle, url: `https://hairpinns.com/collections/${handle}` },
  ]);

  const collectionPageSchema = generateCollectionPageSchema({
    name: collectionTitle,
    description: collectionDescription,
    url: `https://hairpinns.com/collections/${handle}`,
    image: shopifyImage(collection?.image?.url || getOGImage('collection'), 1200),
    numberOfItems: filteredProducts.length,
    items: filteredProducts.slice(0, 20).map((product) => ({
      name: product.title,
      description: product.description || `${product.title} - Salon-quality hair care product`,
      url: `https://hairpinns.com/products/${product.handle}`,
      image: product.image ? shopifyImage(product.image, 1200) : undefined,
      price: product.price.toString(),
      currency: product.currency || "AUD",
      availability: product.availability?.schema || "OutOfStock",
    })),
  });

  const faqs = getCollectionFAQs(handle);
  const shouldShowControls = products.length >= 6;
  const isKidsGiftCollection = handle === "diy-kids-gift-packs";

  const webPageSchema = generateWebPageSchema({
    name: collectionTitle,
    description: collectionDescription,
    url: `https://hairpinns.com/collections/${handle}`,
  });

  const schemas = [
    breadcrumbSchema,
    collectionPageSchema,
    ...(faqs.length > 0 ? [generateFAQPageSchema(faqs)] : []),
    webPageSchema,
  ];
  const collectionMetaSource = (() => {
    if (!collectionDescription) return `Shop the ${collectionTitle} range at Hair Pinns.`;
    const title = collectionTitle.toLocaleLowerCase("en-AU");
    if (title && collectionDescription.toLocaleLowerCase("en-AU").includes(title)) return collectionDescription;
    return `${collectionTitle}. ${collectionDescription}`;
  })();
  const metaDescription = islandVibes ? "Shop Island Vibes tanning foam, application mitts, blending tools and tan remover at Hair Pinns. Compare current options for Australia-wide delivery." : buildMetaDescription(collectionMetaSource, {
    suffix: "Salon-selected hair care shipped Australia-wide, with free shipping on orders over $150.",
  });

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={islandVibes ? "Island Vibes Self-Tanning Foam & Tools | Hair Pinns" : `${collectionTitle} | Hair Care Australia | Hair Pinns`}
        description={metaDescription}
        canonical={`https://hairpinns.com/collections/${handle}`}
        ogImage={collection?.image?.url || getOGImage('collection')}
        ogType="website"
        hrefLang="en-AU"
        schemaJson={schemas}
        prerenderReady={!giftArtworkLoading}
      />
      <Header />
      

      {/* Exit Intent Modal */}
      {/* ExitIntentModal removed */}
      
      <main id="main-content" tabIndex={-1}>
        <ProductTypeFilterBar currentHandle={handle} />

        {/* Breadcrumbs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <Breadcrumbs 
            items={[
              { label: 'Home', href: '/' },
              { label: 'Collections', href: '/collections' },
              { label: collectionTitle }
            ]}
          />
        </div>
        
        {/* Collection Header */}
        <section className="border-y border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-cream))] py-9 md:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_10rem] lg:items-end">
              <div className="flex-1">
                <p className="mb-3 text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--hp-ink)/0.76)]">Collection / Hair Pinns</p>
                <h1 className="mb-4 max-w-[18ch] font-heading text-[clamp(2.6rem,5vw,5rem)] leading-[0.94] tracking-[-0.035em] text-[hsl(var(--hp-ink))]">
                  {collectionTitle}
                </h1>
                {collectionIntroduction && <p className="max-w-3xl whitespace-pre-line text-base leading-7 text-[hsl(var(--hp-ink)/0.72)] md:text-lg">
                  {collectionIntroduction}
                </p>}
              </div>
              {sortedProducts.length > 0 && (
                <div className="border-t border-[hsl(var(--after-hours-plum)/0.22)] pt-3 lg:text-right">
                  <p className="text-[0.62rem] uppercase tracking-[0.18em] text-[hsl(var(--hp-ink)/0.76)]">Products</p>
                  <p className="font-heading text-3xl text-[hsl(var(--hp-ink))]">{sortedProducts.length}</p>
                </div>
              )}
            </div>
            
          </div>
        </section>

        {isKidsGiftCollection && <KidsGiftPackBuilder products={(collection?.products?.edges || []).map((edge: { node: any }) => edge.node)} />}

        {/* Controls are only useful once a collection has enough products to compare. */}
        {!isKidsGiftCollection && shouldShowControls && <section className="border-b border-[hsl(var(--after-hours-plum)/0.16)] bg-[hsl(var(--after-hours-paper))]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
              {/* Price & Sort */}
              <div className="flex gap-3 flex-wrap">
                <Select value={priceRange} onValueChange={setPriceRange}>
                  <SelectTrigger aria-label="Filter by price" className="h-11 w-[calc(50%-0.375rem)] min-w-0 rounded-none border-[hsl(var(--after-hours-plum)/0.25)] bg-transparent sm:w-[180px]">
                    <SelectValue placeholder="Price Range" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="under-80">Under $80</SelectItem>
                    <SelectItem value="80-90">$80 - $90</SelectItem>
                    <SelectItem value="over-90">Over $90</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger aria-label="Sort products" className="h-11 w-[calc(50%-0.375rem)] min-w-0 rounded-none border-[hsl(var(--after-hours-plum)/0.25)] bg-transparent sm:w-[180px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="name-asc">Name: A-Z</SelectItem>
                    <SelectItem value="name-desc">Name: Z-A</SelectItem>

                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </section>}

        {/* Products Grid */}
        {!isKidsGiftCollection && <section className="bg-[hsl(var(--after-hours-paper))] py-10 md:py-14" aria-labelledby="collection-products-heading">
          <h2 id="collection-products-heading" className="sr-only">Products in {collectionTitle}</h2>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {sortedProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-lg text-muted-foreground">
                  No products available in this collection.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 lg:grid-cols-3">
                {sortedProducts.map((product, index) => (
                  <article 
                    key={product.id} 
                    className="group flex min-w-0 flex-col border-t border-[hsl(var(--after-hours-plum)/0.22)] pt-3"
                  >
                    {/* Image - clickable to product page */}
                    <Link
                      to={`/products/${product.handle}`}
                      className="relative block aspect-square overflow-hidden bg-[hsl(var(--after-hours-cream))] focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-inset"
                    >
                      <img
                        src={shopifyImageWebp(product.image, 640)}
                        srcSet={[320, 480, 640, 960].map((width) => `${shopifyImageWebp(product.image, width)} ${width}w`).join(", ")}
                        alt={product.title}
                        className="h-full w-full object-contain transition-opacity duration-slow group-hover:opacity-90"
                        loading={index < 2 ? "eager" : "lazy"}
                        fetchPriority={index < 2 ? "high" : "auto"}
                        decoding="async"
                        width="600"
                        height="600"
                        sizes="(max-width: 639px) calc((100vw - 48px) / 2), (max-width: 1023px) calc((100vw - 80px) / 2), (max-width: 1279px) calc((100vw - 128px) / 3), 384px"
                      />
                      {(!product.availableForSale || product.availability?.schema === "OutOfStock") && (
                        <Badge
                          variant="destructive"
                          className="absolute top-3 left-3 bg-[hsl(var(--hp-ink))] text-white hover:bg-[hsl(var(--hp-ink))]"
                        >
                          Out of Stock
                        </Badge>
                      )}
                      {product.availability?.schema === "BackOrder" && (
                        <Badge
                          variant="outline"
                          className="absolute left-3 top-3 rounded-none border-[hsl(var(--after-hours-copper))] bg-[hsl(var(--after-hours-cream))] text-[hsl(var(--hp-ink))]"
                        >
                          Available to order
                        </Badge>
                      )}
                    </Link>

                    {/* Content */}
                    <div className="flex flex-1 flex-col pt-4">
                      <h3 className="mb-2 line-clamp-3 font-heading text-base leading-tight text-[hsl(var(--hp-ink))] sm:text-lg">
                        <Link
                          to={`/products/${product.handle}`}
                          className="transition-colors hover:text-[hsl(var(--after-hours-copper))]"
                        >
                          {product.title}
                        </Link>
                      </h3>

                      <div className="flex items-baseline gap-2 mb-1">
                        {(() => {
                          const priceText = formatPrice(product.price, product.currency || "AUD");
                          if (!priceText) return null;
                          const compareAt =
                            product.originalPrice && product.originalPrice > product.price
                              ? product.originalPrice
                              : undefined;
                          const compareText = compareAt
                            ? formatPrice(compareAt, product.currency || "AUD")
                            : "";
                          return (
                            <>
                              <p className="text-lg font-semibold text-[hsl(var(--hp-ink))] sm:text-2xl">{product.pricePrefix}{priceText}</p>
                              {compareText && (
                                <p className="text-sm font-semibold text-muted-foreground line-through decoration-muted-foreground/30">
                                  {compareText}
                                </p>
                              )}
                            </>
                          );
                        })()}
                      </div>
                      <p className="mb-3 text-[0.66rem] leading-4 text-[hsl(var(--hp-ink)/0.76)]">Afterpay &middot; Zip available</p>

                      {/* Actions */}
                      <div className="mt-auto flex gap-2 border-t border-[hsl(var(--after-hours-plum)/0.14)] pt-3">
                        {product.hasMultipleVariants ? (
                          <Button
                            asChild
                            variant="primary"
                            size="sm"
                            className="min-h-11 flex-1 rounded-none bg-[hsl(var(--after-hours-plum))] px-2 text-xs text-[hsl(var(--after-hours-cream))] sm:text-sm"
                          >
                            <Link to={`/products/${product.handle}`} aria-label={`Choose options for ${product.title}`}>
                              Choose options
                            </Link>
                          </Button>
                        ) : (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="hidden min-h-11 flex-1 rounded-none border-[hsl(var(--after-hours-plum)/0.28)] px-2 text-xs md:inline-flex md:text-sm"
                              onClick={() => setQuickViewHandle(product.handle)}
                            >
                              Quick View
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              className="min-h-11 flex-1 rounded-none bg-[hsl(var(--after-hours-plum))] px-2 text-xs text-[hsl(var(--after-hours-cream))] sm:text-sm"
                              onClick={() => handleAddToBag(product.handle, product.quickAddVariantId)}
                              disabled={!product.availableForSale || !product.quickAddVariantId || addingToCart === product.handle}
                            >
                              <ShoppingBag className="mr-1 hidden h-4 w-4 sm:block" aria-hidden="true" />
                              {addingToCart === product.handle ? "Adding..." : "Add to Bag"}
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
                {isGiftCollection && <KidsGiftCollectionCard artwork={giftArtwork[DIY_KIDS_GIFTS.handle]} />}
              </div>
            )}
          </div>
        </section>}

        {handle === "shampoo-conditioners" && (
          <section className="border-t border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] py-10 md:py-14">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <h2 className="font-heading text-3xl leading-tight text-[hsl(var(--hp-ink))]">Not sure which shampoo to choose?</h2>
              <p className="mt-4 text-base leading-7 text-[hsl(var(--hp-ink)/0.78)]">
                This collection includes different kinds of shampoo and conditioner. If you're looking for one without sulphates, use my{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">sulphate free shampoo guide</Link>
                {" "}to compare options for coloured, blonde, dry, curly or fine hair.
              </p>
            </div>
          </section>
        )}
        {handle === "colour-treated-hair" && (
          <section className="border-t border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] py-10 md:py-14">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <p className="text-base leading-7 text-[hsl(var(--hp-ink)/0.78)]">
                Want to avoid sulphates in your wash routine? Compare{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">sulphate free shampoo and conditioner options</Link>.
              </p>
            </div>
          </section>
        )}
        {handle === "pump-up-the-volume" && (
          <section className="border-t border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] py-10 md:py-14">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <p className="text-base leading-7 text-[hsl(var(--hp-ink)/0.78)]">
                If you prefer sulphate free shampoo, read my comparison of{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">sulphate free shampoos for different hair types</Link>.
              </p>
            </div>
          </section>
        )}
        {handle === "juuce-botanicals" && (
          <section className="border-t border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] py-10 md:py-14">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <p className="text-base leading-7 text-[hsl(var(--hp-ink)/0.78)]">
                Choosing between Juuce, Pure and Aromaganic? Use my{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">guide to choosing sulphate free shampoo</Link>.
              </p>
            </div>
          </section>
        )}

        {faqs.length > 0 && (
          <section className="border-t border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] py-12 md:py-16" aria-labelledby="collection-faq-heading">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-8">
              <div>
                <p className="after-hours-kicker text-[hsl(var(--hp-ink)/0.72)]">Before you choose</p>
                <h2 id="collection-faq-heading" className="mt-4 max-w-[10ch] font-heading text-4xl leading-[0.96] text-[hsl(var(--hp-ink))]">Questions about this range.</h2>
              </div>
              <div className="border-t border-[hsl(var(--after-hours-plum)/0.2)]">
                {faqs.map((faq) => (
                  <details key={faq.question} className="group border-b border-[hsl(var(--after-hours-plum)/0.2)] py-4">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[hsl(var(--hp-ink))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--after-hours-copper))]">
                      {faq.question}
                      <span className="shrink-0 text-[hsl(var(--after-hours-copper))] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <p className="pb-2 pr-8 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}


        {/* Recently Viewed */}
        {(() => {
          try {
            const stored = JSON.parse(localStorage.getItem("hp_recent_products") || "[]");
            const recent = stored.filter((p: any) => p.slug && p.image).slice(0, 4);
            if (recent.length < 2) return null;
            return (
              <section className="py-12 border-t border-border">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <h2 className="text-lg font-heading font-semibold text-heading mb-6">Recently viewed</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {recent.map((p: any) => (
                      <Link key={p.slug} to={`/products/${p.slug}`} className="group">
                        <div className="mb-2 aspect-square overflow-hidden bg-[hsl(var(--after-hours-cream))]">
                          <img src={shopifyImageWebp(p.image, 640)}
                            srcSet={[320, 480, 640].map((width) => `${shopifyImageWebp(p.image, width)} ${width}w`).join(", ")}
                            sizes="(max-width: 639px) calc((100vw - 48px) / 2), (max-width: 1279px) calc((100vw - 112px) / 4), 288px"
                            alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy"
              decoding="async"
              width="800"
              height="800"
            />
                        </div>
                        <p className="line-clamp-1 text-sm font-medium text-heading transition-colors group-hover:text-[hsl(var(--after-hours-copper))]">{p.title}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            );
          } catch { return null; }
        })()}

        {handle && (
          <RelatedContent
            topics={topicsForCollection(handle).map((t) => t.slug)}
            show={["service", "blog"]}
            heading="Services & reading about this range"
          />
        )}
      </main>
      <Footer />

      {/* Quick View Modal */}
      {quickViewHandle && (
        <QuickViewModal
          productHandle={quickViewHandle}
          open={!!quickViewHandle}
          onClose={() => setQuickViewHandle(null)}
        />
      )}
    </div>
  );
};

export default CollectionDetail;
