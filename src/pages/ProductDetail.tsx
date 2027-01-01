import { auditImageUrl } from '../../shared/auditImageUrl.js';
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, ShoppingBag, Zap } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { loadProductByHandle } from "@/lib/shopify";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import { buildMetaDescription } from "@/lib/metadata";
import { productBrand, recommendationCollection } from "@/lib/productBrand";
import RelatedContent from "@/components/RelatedContent";
import { topicsForCollection } from "@/data/topicMap";
import { addCartLines } from "@/lib/cartApi";
import { getCampaign } from '@/lib/campaignAttribution';
import { readCheckoutLinker } from '@/lib/checkout';
import { productIdentifiers } from '@/lib/productIdentifiers';
import { canonicalSiteUrl } from '@/config/businessConfig';
import { trackAddToCart, trackBeginCheckout, trackProductView, trackFunnelStep } from "@/lib/ecommerceTracking";
import { notify } from "@/hooks/use-toast";

import SocialShareBar from "@/components/blog/SocialShareBar";
import PaymentBadges from "@/components/product/PaymentBadges";
import StickyAddToCart from "@/components/conversion/StickyAddToCart";
import ProductRecommendations from "@/components/product/ProductRecommendations";
import ProductReviews from "@/components/product/ProductReviews";
import { SilentErrorBoundary } from "@/components/ErrorBoundary";
import { formatPrice } from "@/lib/utils";
import { getOGImage } from "@/lib/sitemap";
import { generateEnhancedProductSchema, generateBreadcrumbSchema, generateWebPageSchema, generateHowToSchema } from "@/lib/schema";
import { getProductHowTo } from "@/data/productHowTo";
import { FREE_SHIPPING_THRESHOLD_DISPLAY } from "@/config/shippingConfig";
import { getProductAvailability } from "@/lib/productAvailability";
import { productOptionGuidance } from "@/lib/productOptionGuidance";
import { getProductAdvice } from "@/lib/productAdvice";
import { getProductSeoOverride } from "@/lib/productSeo";
import { ProductDescription } from "@/components/product/ProductDescription";
import JenaExplainsVideo from "@/components/media/JenaExplainsVideo";
import { productJenaVideo } from "@/data/jenaExplainsVideos";

const buildShopifySrcSet = (url: string, widths: number[]) =>
  widths.map((width) => `${shopifyImage(url, width)} ${width}w`).join(", ");

const buildShopifyWebpSrcSet = (url: string, widths: number[]) =>
  widths.map((width) => `${shopifyImageWebp(url, width)} ${width}w`).join(", ");

const imagesMatch = (left: any, right: any): boolean => Boolean(left && right && (
  (left.id && right.id && left.id === right.id) || (left.url && right.url && left.url === right.url)
));

const ProductDetail = () => {
  const { handle } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedVariantValues = searchParams.getAll("variant");
  const requestedVariant = requestedVariantValues.length === 0 ? null : requestedVariantValues.length === 1 && requestedVariantValues[0] ? requestedVariantValues[0] : 'unavailable';
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [currentImage, setCurrentImage] = useState(0);
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [addingToCart, setAddingToCart] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [recommendationsReady, setRecommendationsReady] = useState(false);
  const handleRecommendationsReady = useCallback(() => setRecommendationsReady(true), []);
  const zoomButtonRef = useRef<HTMLButtonElement>(null);

  // Cancel the actual request on navigation. The reader bounds each attempt
  // and retries once; a timeout must never masquerade as a missing product.
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    const fetchProduct = async () => {
      if (!handle) return;

      setLoading(true);
      setLoadError(false);
      setProduct(null);
      try {
        const productData = await loadProductByHandle(handle, controller.signal);

        if (!isMounted) return;

        if (productData) {
          // Products must have at least one variant to be purchasable
          const hasVariants = productData.variants?.edges?.length > 0;
          if (!hasVariants) {
            throw new Error("Product response has no purchasable variants");
          }

          setProduct(productData);

          const variants = productData.variants.edges;
          const linkedId = new URLSearchParams(window.location.search).get("variant");
          const firstAvailableVariant = linkedId
            ? variants.find((v: any) => v.node.id === linkedId || v.node.id.split('/').pop() === linkedId)?.node
            : variants.find((v: any) => v.node.availableForSale)?.node || variants[0]?.node;
          const viewPrice = parseFloat(
            firstAvailableVariant?.price?.amount
              || productData.priceRange?.minVariantPrice?.amount
              || "0"
          );
          const viewCurrency = firstAvailableVariant?.price?.currencyCode
            || productData.priceRange?.minVariantPrice?.currencyCode
            || "AUD";

          // Optional analytics must not hide an otherwise valid product.
          void Promise.all([
            trackProductView({
              product_id: productData.id,
              variant_id: firstAvailableVariant?.id,
              title: productData.title,
              price: viewPrice,
              currency: viewCurrency,
              quantity: 1,
            }),
            trackFunnelStep("view", {
              product_id: productData.id,
              product_title: productData.title,
            }),
          ]).catch((error) => {
            console.warn("Product view tracking failed:", error);
          });

          // Save to recently viewed (for collection pages)
          try {
            const firstImg = productData.images?.edges?.[0]?.node?.url || "";
            const recentItem = { slug: productData.handle, title: productData.title, image: firstImg, price: parseFloat(productData.priceRange?.minVariantPrice?.amount || "0") };
            const stored = JSON.parse(localStorage.getItem("hp_recent_products") || "[]");
            const filtered = stored.filter((p: any) => p.slug !== productData.handle);
            filtered.unshift(recentItem);
            localStorage.setItem("hp_recent_products", JSON.stringify(filtered.slice(0, 8)));
          } catch {}

        }
      } catch (error) {
        if (!isMounted || controller.signal.aborted) return;
        console.error("Failed to fetch product:", error);
        setLoadError(true);
        setProduct(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();
    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [handle, loadAttempt]);

  // Honour direct links (including sold-out options) and same-page URL changes.
  // An invalid link must not quietly select a different item for purchase.
  useEffect(() => {
    if (!product) return;
    const variants = product.variants.edges.map((edge: any) => edge.node);
    const variant = requestedVariant
      ? variants.find((item: any) => item.id === requestedVariant || item.id.split('/').pop() === requestedVariant)
      : variants.find((item: any) => item.availableForSale) || variants[0];
    setActiveVariantId(variant?.id ?? null);
    setSelectedOptions(Object.fromEntries((variant?.selectedOptions || []).map((option: any) => [option.name, option.value])));
    const index = product.images?.edges?.findIndex((edge: any) => imagesMatch(edge.node, variant?.image)) ?? -1;
    setCurrentImage(index >= 0 ? index : 0);
  }, [product, requestedVariant]);

  const selectVariant = (variant: any) => {
    setActiveVariantId(variant.id);
    setSelectedOptions(Object.fromEntries((variant.selectedOptions || []).map((option: any) => [option.name, option.value])));
    const index = product.images?.edges?.findIndex((edge: any) => imagesMatch(edge.node, variant.image)) ?? -1;
    if (index >= 0) setCurrentImage(index);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('variant', variant.id.split('/').pop());
    setSearchParams(nextParams, { replace: true, preventScrollReset: true });
  };

  const variantsForImage = (image: any) => (product?.variants?.edges || [])
    .map((edge: any) => edge.node).filter((variant: any) => imagesMatch(image, variant.image));

  const selectImage = (index: number) => {
    setCurrentImage(index);
    const matching = variantsForImage(product.images.edges[index]?.node);
    // Shared or lifestyle images cannot identify an exact purchasable variant.
    if (matching.length === 1) selectVariant(matching[0]);
  };

  // Prerender fallback: if Shopify is slow or stalls entirely, inject the
  // readiness marker after a short grace period so the build can snapshot the
  // loading shell instead of timing out on the route. The final data render
  // still replaces this marker when it arrives.
  useEffect(() => {
    const ua = navigator.userAgent || "";
    if (!loading || ua.indexOf("HairPinnsPrerender") === -1) return;

    const fallbackTimer = window.setTimeout(() => {
      if (document.getElementById("prerender-ready-marker")) return;
      const marker = document.createElement("div");
      marker.id = "prerender-ready-marker";
      marker.style.display = "none";
      marker.setAttribute("data-prerender-fallback", "loading");
      document.body.appendChild(marker);
    }, 6000);

    return () => window.clearTimeout(fallbackTimer);
  }, [loading]);

  useEffect(() => {
    setRecommendationsReady(false);
  }, [handle]);

  // Keep the prerender snapshot waiting until Pairs well with links are in the HTML.
  useEffect(() => {
    const ua = navigator.userAgent || "";
    if (loading || recommendationsReady || ua.indexOf("HairPinnsPrerender") === -1) return;

    const fallbackTimer = window.setTimeout(() => {
      setRecommendationsReady(true);
    }, 8000);

    return () => window.clearTimeout(fallbackTimer);
  }, [loading, recommendationsReady]);

  // Handle option selection
  const handleOptionChange = (optionName: string, value: string) => {
    if (!product?.variants?.edges) return;
    const newOptions = { ...selectedOptions, [optionName]: value };
    setSelectedOptions(newOptions);

    // Find matching variant
    const matchingVariant = product.variants.edges.find((edge: any) => {
      const variant = edge.node;
      return (variant.selectedOptions || []).every((opt: any) =>
        newOptions[opt.name] === opt.value
      );
    });

    if (matchingVariant) selectVariant(matchingVariant.node);
    else setActiveVariantId(null);
  };

  // Handle add to bag - use server-side Edge Function
  const handleAddToBag = async () => {
    if (!activeVariantId || !product?.variants.edges.some((edge: any) => edge.node.id === activeVariantId && edge.node.availableForSale)) return;

    setAddingToCart(true);

    try {
      const cart = await addCartLines([{ merchandiseId: activeVariantId, quantity: 1 }]);
      const cartId = cart.id;

      // Track the confirmed Shopify cart mutation in browser analytics.
      const activeVariant = product.variants?.edges?.find((e: any) => e.node.id === activeVariantId)?.node;
      const price = activeVariant ? parseFloat(activeVariant.price?.amount || "0") : 0;

      // Track funnel step: intent
      trackFunnelStep("intent", {
        product_id: product.id,
        product_title: product.title,
        price,
      });

      void trackAddToCart({
        product_id: product.id,
        title: product.title,
        variant_id: activeVariantId,
        price: price,
        currency: "AUD",
        quantity: 1,
      });

      notify.success("Added to bag!");
      window.dispatchEvent(new CustomEvent("hp:openMiniCart", { detail: { cart, cartId } }));
    } catch (error: any) {
      console.error("Add to bag failed:", error);
      notify.error("We couldn't add this to your bag. Please try again or contact us.");
    } finally {
      setAddingToCart(false);
    }
  };

  // Handle buy now - server-side checkout
  const handleBuyNow = async () => {
    if (!activeVariantId || !product?.variants.edges.some((edge: any) => edge.node.id === activeVariantId && edge.node.availableForSale)) return;

    setBuyingNow(true);

    try {
      const activeVariant = product.variants?.edges?.find((e: any) => e.node.id === activeVariantId)?.node;
      const price = activeVariant ? parseFloat(activeVariant.price?.amount || "0") : 0;

      // A direct buy-now action starts checkout without first mutating the cart.
      // Emit begin_checkout only so add_to_cart remains tied to confirmed cart writes.
      await trackBeginCheckout({
        cart_total: price,
        item_count: 1,
        currency: "AUD",
        items: [{
          product_id: product.id,
          variant_id: activeVariantId,
          title: product.title,
          price,
          currency: "AUD",
          quantity: 1,
        }],
      });

      // A top-level form navigation lets the browser follow Netlify's 303 to
      // Shopify. A fetch() request follows cross-origin redirects under CORS
      // and can fail before JavaScript ever receives the checkout URL.
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = `${window.location.origin}/.netlify/functions/checkout?redirect=true`;
      form.style.display = 'none';

      const linesInput = document.createElement('input');
      linesInput.type = 'hidden';
      linesInput.name = 'lines';
      linesInput.value = JSON.stringify([{ merchandiseId: activeVariantId, quantity: 1 }]);
      form.appendChild(linesInput);

      const campaignInput = document.createElement('input');
      campaignInput.type = 'hidden';
      campaignInput.name = 'campaign';
      campaignInput.value = JSON.stringify(getCampaign());
      form.appendChild(campaignInput);

      const linker = await readCheckoutLinker();
      if (linker) {
        const linkerInput = document.createElement('input');
        linkerInput.type = 'hidden';
        linkerInput.name = 'linker';
        linkerInput.value = linker;
        form.appendChild(linkerInput);
      }

      document.body.appendChild(form);
      form.submit();
    } catch (error) {
      console.error("Buy now failed:", error);
      notify.error("Unable to proceed to checkout. Please try again.");
      setBuyingNow(false);
    }
    // Don't reset setBuyingNow(false) if redirect succeeds - page will navigate away
  };

  // Navigate images
  const nextImage = () => {
    const edges = product?.images?.edges;
    if (!edges?.length) return;
    selectImage((currentImage + 1) % edges.length);
  };

  const prevImage = () => {
    const edges = product?.images?.edges;
    if (!edges?.length) return;
    selectImage((currentImage - 1 + edges.length) % edges.length);
  };

  const variantEdges = product?.variants?.edges ?? [];
  const images = (product?.images?.edges ?? []).map((e: any) => e?.node).filter(Boolean);
  const imageUrls = images
    .map((img: any) => img?.url)
    .filter(Boolean)
    .map((url: string) => auditImageUrl(shopifyImage(url, 1200)));

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead
          title="Loading product… | Hair Pinns"
          description="Loading product details. Hair Pinns ships hair care Australia-wide with free shipping over $150."
          canonical={`https://hairpinns.com/products/${handle ?? ""}`}
          noIndex={true}
          prerenderReady={false}
        />
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-[hsl(var(--after-hours-copper))]"></div>
            {/* h1 kept (visually as a spinner caption) so prerender snapshots
                captured during slow Shopify responses still satisfy the SEO
                smoke test. Page is noindex, so this title never reaches an
                index, it's purely a structural-integrity backstop. */}
            <h1 className="sr-only">Loading product</h1>
            <p className="text-muted-foreground">Loading product...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead title="Unable to load product | Hair Pinns" description="Product details are temporarily unavailable. Please try again." canonical={`https://hairpinns.com/products/${handle ?? ""}`} noIndex={true} />
        <Header />
        <main className="flex items-center justify-center min-h-[60vh] px-4">
          <div className="text-center max-w-md" role="alert">
            <h1 className="text-2xl font-bold text-heading mb-2">We couldn’t load this product</h1>
            <p className="text-muted-foreground mb-6">There was a temporary problem loading the details. Please try again.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button variant="primary" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>Try again</Button>
              <Button asChild variant="outline"><Link to="/collections">Browse Collections</Link></Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead
          title={`Product not found: ${handle ?? "unknown"} | Hair Pinns`}
          description="This product doesn't exist or has been removed. Browse our full hair care range at Hair Pinns, shipped Australia-wide."
          canonical={`https://hairpinns.com/products/${handle ?? ""}`}
          noIndex={true}
        />
        <Header />
        <main className="flex items-center justify-center min-h-[60vh] px-4">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-bold text-heading mb-2">Product not found</h1>
            <p className="text-muted-foreground mb-6">
              This product doesn&apos;t exist or may have been removed from our store.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild variant="primary">
                <Link to="/collections">Browse Collections</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/search">Search Products</Link>
              </Button>
              <Button asChild variant="ghost">
                <Link to="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Resolve synchronously so the first render, schema and prerender agree.
  // A partially selected, nonexistent combination must not reuse the URL's
  // previous variant while the shopper completes their other options.
  const hasUnmatchedOptions = activeVariantId === null && Object.keys(selectedOptions).length > 0;
  const activeVariant = hasUnmatchedOptions ? undefined : requestedVariant !== null
    ? variantEdges.find((e: any) => e.node.id === requestedVariant || e.node.id.split('/').pop() === requestedVariant)?.node
    : variantEdges.find((e: any) => e.node.id === activeVariantId)?.node || variantEdges.find((e: any) => e.node.availableForSale)?.node || variantEdges[0]?.node;
  const price = activeVariant ? parseFloat(activeVariant.price?.amount || "0") : 0;
  const compareAtPrice = activeVariant?.compareAtPrice?.amount
    ? parseFloat(activeVariant.compareAtPrice.amount)
    : null;
  const availability = getProductAvailability(activeVariant);
  const isAvailable = availability.canPurchase;
  const isDigitalProduct = activeVariant?.requiresShipping === false || (!activeVariant && variantEdges.every((e: any) => e.node.requiresShipping === false));

  const currentImg = images[currentImage];

  // Get unique option names
  const uniqueOptionNames = new Set<string>();
  variantEdges.forEach((edge: any) => {
    (edge.node.selectedOptions || []).forEach((opt: any) => {
      uniqueOptionNames.add(opt.name);
    });
  });

  // Get unique values for each option
  const getOptionValues = (optionName: string) => {
    const values = new Set<string>();
    variantEdges.forEach((edge: any) => {
      const option = (edge.node.selectedOptions || []).find((opt: any) => opt.name === optionName);
      if (option) values.add(option.value);
    });
    return Array.from(values);
  };

  const visibleOptionNames = Array.from(uniqueOptionNames).filter((optionName) => {
    const values = getOptionValues(optionName);
    return !(optionName === "Title" && values.length === 1 && values[0] === "Default Title");
  });
  const optionGuidance = productOptionGuidance(visibleOptionNames, variantEdges.length, images.length);
  const productAdvice = getProductAdvice(product.descriptionHtml || "");

  // Build product schemas
  const productSeo = getProductSeoOverride(handle);
  const productDescription = productSeo?.description ?? buildMetaDescription(
    product.description || `${product.title} - Professional hair care product from Hair Pinns`,
    { suffix: isDigitalProduct ? "Delivered digitally by email. No physical shipping required." : "Shipped Australia-wide. Free shipping over $150." },
  );

  const productSchemas = [
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Collections", url: "https://hairpinns.com/collections" },
      { name: product.title, url: `https://hairpinns.com/products/${handle}` },
    ]),
    (() => {
      if (!activeVariant) return null;
      try {
        const identifiers = productIdentifiers(activeVariant);
        return generateEnhancedProductSchema({
          name: product.title,
          description: product.description || `${product.title} - Professional hair care product from Hair Pinns`,
          image: imageUrls.length > 0 ? imageUrls : [getOGImage('product')],
          url: canonicalSiteUrl(`/products/${handle}/?variant=${activeVariant.id.split('/').pop()}`),
          price: (Number.isFinite(price) ? price : 0).toString(),
          currency: activeVariant?.price?.currencyCode || "AUD",
          brand: productBrand(product),
          sku: identifiers.sku,
          productID: product.id,
          gtin: identifiers.gtin,
          mpn: identifiers.mpn,
          availability: availability.schema,
          requiresShipping: activeVariant?.requiresShipping !== false,
          // productType reflects Shopify's product taxonomy ("Shampoo",
          // "Conditioner", "Treatment") - Google uses this for product
          // categorization in Merchant Listings.
          category: product.productType || "Hair Care",
        });
      } catch (e) {
        console.warn("Product schema generation failed:", e);
        return {};
      }
    })(),
    generateWebPageSchema({
      name: product.title,
      description: product.description || `${product.title} - Professional hair care product from Hair Pinns`,
      url: `https://hairpinns.com/products/${handle}`,
    }),
    ...(() => {
      const howTo = getProductHowTo(handle, product.title);
      if (!howTo) return [];
      return [generateHowToSchema({
        name: howTo.name,
        description: howTo.description,
        step: howTo.step,
        supply: howTo.supply?.map((s) => ({ name: s })),
      })];
    })(),
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={productSeo?.title ?? `${product.title} | Hair Pinns`}
        description={productDescription}
        canonical={canonicalSiteUrl(`/products/${handle}`)}
        ogImage={images[0]?.url ? shopifyImage(images[0].url, 1200) : getOGImage('product')}
        ogType="product"
        hrefLang="en-AU"
        schemaJson={productSchemas}
        prerenderReady={recommendationsReady}
      />

      <Header />


      {/* Exit Intent Modal */}
      {/* ExitIntentModal removed */}

      <main id="main-content" tabIndex={-1}>
        {/* Breadcrumbs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <Breadcrumbs
            items={[
              { label: 'Home', href: '/' },
              { label: 'Collections', href: '/collections' },
              { label: product.title }
            ]}
          />
        </div>

        {/* Product Section */}
        <section data-product-detail-core="" className="border-b border-[hsl(var(--after-hours-plum)/0.16)] bg-[hsl(var(--after-hours-paper))] py-6 md:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-9 lg:grid-cols-[minmax(0,1.08fr)_minmax(26rem,0.92fr)] lg:gap-16">
              {/* Left: Gallery */}
              <div className="min-w-0 space-y-3">
                {/* Main image and dedicated zoom control */}
                <div className="group relative aspect-square overflow-hidden border-y border-[hsl(var(--after-hours-plum)/0.16)] bg-[hsl(var(--after-hours-cream))] cursor-zoom-in">
                  <button
                    ref={zoomButtonRef}
                    type="button"
                    className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset"
                    onClick={() => setLightboxOpen(true)}
                    aria-label={`Open ${product.title} image ${currentImage + 1} full screen`}
                  >
                  <picture className="block w-full h-full">
                    <source
                      type="image/webp"
                      srcSet={buildShopifyWebpSrcSet(currentImg?.url || "/placeholder.svg", [480, 800, 1200, 1600])}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <source
                      srcSet={buildShopifySrcSet(currentImg?.url || "/placeholder.svg", [480, 800, 1200, 1600])}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <img
                      src={shopifyImage(currentImg?.url || "/placeholder.svg", 1200)}
                      alt={currentImg?.altText || product.title}
                      className="h-full w-full object-contain"
                      width={currentImg?.width || 800}
                      height={currentImg?.height || 800}
                      decoding="async"
                      fetchpriority="high"
                    />
                  </picture>
                  </button>

                  {/* Navigation arrows: 44px targets, visible on touch devices. */}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={prevImage}
                        className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[hsl(var(--after-hours-plum)/0.28)] bg-[hsl(var(--after-hours-paper)/0.94)] text-[hsl(var(--hp-ink))] transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={nextImage}
                        className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-[hsl(var(--after-hours-plum)/0.28)] bg-[hsl(var(--after-hours-paper)/0.94)] text-[hsl(var(--hp-ink))] transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {/* Dots Indicator, the visible pill is 8px tall, but the
                       interactive hit-area is 44×44 (transparent padding) to
                       meet WCAG/Lighthouse tap-target. */}
                  {images.length > 1 && images.length <= 6 && (
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                      {images.map((_: any, index: number) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => selectImage(index)}
                          className="group/dot w-11 h-11 flex items-center justify-center focus-visible:outline-none"
                          aria-label={`View image ${index + 1}`}
                          aria-current={index === currentImage ? "true" : undefined}
                        >
                          <span
                            aria-hidden="true"
                            className={`block h-1.5 transition-all group-focus-visible/dot:ring-2 group-focus-visible/dot:ring-brand-500 ${
                              index === currentImage ? "w-6 bg-[hsl(var(--after-hours-plum))]" : "w-2 bg-[hsl(var(--after-hours-plum)/0.32)]"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* One scrollable row keeps options and price close to the product
                    on mobile, even for products with many style photographs. */}
                {images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 sm:gap-3" data-product-thumbnails="" role="group" aria-label="Product photographs, scroll for more">
                    {images.map((image: any, index: number) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => selectImage(index)}
                        aria-label={variantsForImage(image).length === 1 ? `Select ${variantsForImage(image)[0].title}, image ${index + 1}` : `View gallery image ${index + 1} (does not change selected options)`}
                        aria-pressed={index === currentImage}
                        className={`h-[72px] w-[72px] shrink-0 overflow-hidden border transition-all sm:h-20 sm:w-20 ${
                          index === currentImage ? "border-[hsl(var(--after-hours-plum))]" : "border-[hsl(var(--after-hours-plum)/0.14)] hover:border-[hsl(var(--after-hours-plum)/0.4)]"
                        }`}
                      >
                        <picture className="block w-full h-full">
                          <source
                            type="image/webp"
                            srcSet={buildShopifyWebpSrcSet(image?.url || "/placeholder.svg", [160, 240, 320])}
                            sizes="200px"
                          />
                          <source
                            srcSet={buildShopifySrcSet(image?.url || "/placeholder.svg", [160, 240, 320])}
                            sizes="200px"
                          />
                          <img
                            src={shopifyImage(image?.url || "/placeholder.svg", 320)}
                            alt={image?.altText || `${product.title} ${index + 1}`}
                            className="h-full w-full bg-[hsl(var(--after-hours-cream))] object-contain"
                            width="200"
                            height="200"
                            loading="lazy"
                            decoding="async"
                          />
                        </picture>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Product Info */}
              <div className="min-w-0 space-y-6 lg:pt-2">
                <div>
                  <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--hp-ink)/0.76)]">
                    {productBrand(product) ? `Product / ${productBrand(product)}` : "Selected by Hair Pinns"}
                  </p>
                  <h1 className="mt-4 max-w-[24ch] font-heading text-[clamp(1.75rem,4vw,3rem)] leading-[1.1] tracking-[-0.025em] text-[hsl(var(--hp-ink))]">
                    {product.title}
                  </h1>
                </div>

                <div className="border-y border-[hsl(var(--after-hours-plum)/0.18)] py-4">
                  <div className="flex items-end justify-between gap-4">
                    <div className="flex flex-wrap items-baseline gap-3">
                      <span className="font-heading text-3xl text-[hsl(var(--hp-purple))]">
                        {activeVariant ? formatPrice(Number.isFinite(price) ? price : 0, "AUD") : "Choose an option"}
                      </span>
                      {compareAtPrice && compareAtPrice > price && (
                        <span className="text-sm text-[hsl(var(--hp-ink)/0.58)] line-through">
                          {formatPrice(compareAtPrice, "AUD")}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${isAvailable ? "text-[hsl(var(--hp-ink)/0.72)]" : "text-destructive"}`}>
                      {activeVariant ? availability.label : "Option unavailable"}
                    </p>
                  </div>
                  <p className="mt-2 text-xs text-[hsl(var(--hp-ink)/0.62)]">Australian dollars. Tax included.</p>
                </div>

                {visibleOptionNames.map((optionName) => (
                  <div key={optionName} className="space-y-2">
                    <label
                      id={`product-option-${optionName.replace(/\s+/g, '-').toLowerCase()}-label`}
                      htmlFor={`product-option-${optionName.replace(/\s+/g, '-').toLowerCase()}`}
                      className="text-sm font-medium text-[hsl(var(--hp-ink))]"
                    >
                      {optionName}
                    </label>
                    <Select
                      value={selectedOptions[optionName] || ""}
                      onValueChange={(value) => handleOptionChange(optionName, value)}
                    >
                      <SelectTrigger
                        id={`product-option-${optionName.replace(/\s+/g, '-').toLowerCase()}`}
                        aria-labelledby={`product-option-${optionName.replace(/\s+/g, '-').toLowerCase()}-label`}
                        className="h-11 w-full rounded-none border-[hsl(var(--after-hours-plum)/0.25)] bg-transparent"
                      >
                        <SelectValue placeholder={`Select ${optionName}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionValues(optionName).map((value) => (
                          <SelectItem key={value} value={value}>{value}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                ))}

                {!activeVariant && <p role="status" className="text-sm text-destructive">This option is not available. Please choose an option above; no alternative has been added to your bag.</p>}
                {optionGuidance && <p className="text-sm text-muted-foreground">{optionGuidance}</p>}

                {productAdvice.length > 0 && (
                  <dl aria-label="Product advice" className="space-y-3 border-t border-border pt-4">
                    {productAdvice.map(({ heading, text }) => (
                      <div key={heading}>
                        <dt className="text-sm font-semibold">{heading}</dt>
                        <dd className="mt-1 text-sm leading-6 text-muted-foreground">{text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <div data-product-purchase-actions="" className="space-y-3">
                  <Button
                    variant="primary"
                    size="lg"
                    className="min-h-12 w-full rounded-none bg-[hsl(var(--after-hours-plum))] text-[hsl(var(--after-hours-cream))] shadow-none hover:bg-[hsl(var(--after-hours-plum)/0.9)]"
                    onClick={handleAddToBag}
                    disabled={!isAvailable || addingToCart}
                  >
                    <ShoppingBag className="mr-2 h-5 w-5" />
                    {addingToCart ? "Adding..." : "Add to Bag"}
                  </Button>

                  <Button
                    variant="outline"
                    size="lg"
                    className="min-h-12 w-full rounded-none border-[hsl(var(--after-hours-plum)/0.35)] bg-transparent text-[hsl(var(--hp-ink))] shadow-none"
                    onClick={handleBuyNow}
                    disabled={!isAvailable || buyingNow}
                  >
                    <Zap className="mr-2 h-5 w-5" />
                    {buyingNow ? "Processing..." : "Buy Now"}
                  </Button>
                </div>

                <div className="border-y border-[hsl(var(--after-hours-plum)/0.18)] py-3">
                  {isDigitalProduct ? <>
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--hp-ink)/0.76)]">Digital delivery</p>
                    <p className="mt-2 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">Delivered by email. No physical shipping is required.</p>
                  </> : <>
                  <p className="text-sm font-semibold text-[hsl(var(--hp-ink))]">Free Australian shipping over {FREE_SHIPPING_THRESHOLD_DISPLAY}</p>
                  <details className="mt-2">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-medium text-[hsl(var(--hp-ink))] underline underline-offset-4">
                      Shipping details
                    </summary>
                    <p className="mt-2 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">Allow 1 to 2 business days for processing. Transit estimates start after dispatch and vary by destination. Preorders and items available to order may need extra time before dispatch. Check the product description for availability. Express shipping does not bring forward preorder dispatch.</p>
                    <dl className="mt-2 text-sm text-[hsl(var(--hp-ink)/0.72)]">
                      <div className="flex min-h-11 items-center justify-between border-t border-[hsl(var(--after-hours-plum)/0.14)]"><dt>Standard</dt><dd>$9.95 · See destination estimates</dd></div>
                      <div className="flex min-h-11 items-center justify-between border-t border-[hsl(var(--after-hours-plum)/0.14)]"><dt>Express</dt><dd>$14.95 · Timing varies by destination</dd></div>
                      <div className="flex min-h-11 items-center justify-between border-t border-[hsl(var(--after-hours-plum)/0.14)]"><dt>Orders {FREE_SHIPPING_THRESHOLD_DISPLAY}+</dt><dd>Free standard</dd></div>
                    </dl>
                    <Link to="/policies/shipping" className="inline-flex min-h-11 items-center text-sm font-medium text-[hsl(var(--hp-ink))] underline underline-offset-4">Read shipping policy</Link>
                  </details>
                  </>}
                </div>

                <div>
                  <p className="mb-3 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--hp-ink)/0.76)]">Payment options</p>
                  <SilentErrorBoundary>
                    <PaymentBadges compact />
                  </SilentErrorBoundary>
                </div>

                {/* Product Tabs */}
                <Tabs defaultValue="description" className="w-full border-t border-[hsl(var(--after-hours-plum)/0.18)] pt-3">
                  <TabsList className="h-auto w-full justify-start gap-6 border-b border-[hsl(var(--after-hours-plum)/0.16)] rounded-none bg-transparent p-0">
                    <TabsTrigger value="description" className="min-h-11 rounded-none border-b-2 border-transparent px-0 text-sm font-medium data-[state=active]:border-[hsl(var(--after-hours-plum))] data-[state=active]:bg-transparent">
                      Description
                    </TabsTrigger>
                    {(() => {
                      const howTo = getProductHowTo(handle, product.title);
                      return howTo ? (
                        <TabsTrigger value="how-to-use" className="min-h-11 rounded-none border-b-2 border-transparent px-0 text-sm font-medium data-[state=active]:border-[hsl(var(--after-hours-plum))] data-[state=active]:bg-transparent">
                          How to Use
                        </TabsTrigger>
                      ) : null;
                    })()}
                  </TabsList>

                  <TabsContent value="description" className="mt-4">
                    <div className="prose prose-sm max-w-none text-foreground">
                      <ProductDescription
                        description={product.description}
                        descriptionHtml={product.descriptionHtml}
                      />
                    </div>
                  </TabsContent>

                  <TabsContent value="how-to-use" className="mt-4">
                    {(() => {
                      const howTo = getProductHowTo(handle, product.title);
                      if (!howTo) return null;
                      return (
                        <div className="space-y-4">
                          <p className="text-sm text-muted-foreground">{howTo.description}</p>
                          <ol className="space-y-3">
                            {howTo.step.map((step, i) => (
                              <li key={i} className="flex gap-3">
                                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center border border-[hsl(var(--after-hours-plum)/0.3)] text-xs font-semibold text-[hsl(var(--hp-ink))]">{i + 1}</span>
                                <div>
                                  <p className="text-sm font-medium text-heading">{step.name}</p>
                                  <p className="text-sm text-muted-foreground">{step.text}</p>
                                </div>
                              </li>
                            ))}
                          </ol>
                          {howTo.supply && howTo.supply.length > 0 && (
                            <div className="pt-3 border-t border-border">
                              <p className="text-xs font-medium text-muted-foreground mb-1">You'll need:</p>
                              <p className="text-sm text-foreground">{howTo.supply.join(", ")}</p>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </section>

        {/* Radix supplies focus trapping, Escape handling, and focus restoration. */}
        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          {currentImg?.url ? (
          <DialogContent
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              zoomButtonRef.current?.focus();
            }}
            className="max-w-[96vw] border-0 bg-black/90 p-4 shadow-none sm:rounded-lg [&>button]:text-white [&>button]:opacity-100"
          >
            <DialogTitle className="sr-only">
              Expanded product image: {currentImg.altText || product.title}
            </DialogTitle>
            <picture className="block max-w-[90vw] max-h-[90vh]">
              <source
                type="image/webp"
                srcSet={buildShopifyWebpSrcSet(currentImg.url, [960, 1200, 1600])}
                sizes="90vw"
              />
              <source
                srcSet={buildShopifySrcSet(currentImg.url, [960, 1200, 1600])}
                sizes="90vw"
              />
              <img
                src={shopifyImage(currentImg.url, 1600)}
                alt={currentImg.altText || product.title}
                className="max-w-[90vw] max-h-[90vh] object-contain"
                loading="lazy"
                decoding="async"
                width={currentImg.width || 1600}
                height={currentImg.height || 1600}
              />

            </picture>
          </DialogContent>
          ) : null}
        </Dialog>


        {product && <SilentErrorBoundary><ProductReviews key={product.id} productId={product.id} title={product.title} /></SilentErrorBoundary>}

        <JenaExplainsVideo video={productJenaVideo(handle)} />

        {/* Product Recommendations - wrapped so failures don't break product page */}
        {product && (
          <SilentErrorBoundary>
            <ProductRecommendations
              currentProductId={product.id}
              currentProductHandle={product.handle}
              currentCollectionHandle={recommendationCollection(product)}
              onReady={handleRecommendationsReady}
            />
          </SilentErrorBoundary>
        )}
        {handle === "juuce-radiant-colour-shampoo" && (
          <section className="border-t border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] py-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <p className="text-base leading-7 text-[hsl(var(--hp-ink)/0.82)]">
                Looking at more than one shampoo? Compare{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">other sulphate free shampoos</Link>
                {" "}in my guide.
              </p>
            </div>
          </section>
        )}
        {handle === "juuce-hyaluronic-hydrate-shampoo" && (
          <section className="border-t border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] py-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <p className="text-base leading-7 text-[hsl(var(--hp-ink)/0.82)]">
                Not sure which shampoo to buy? Read my{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">sulphate free shampoo guide for different hair types</Link>.
              </p>
            </div>
          </section>
        )}
        {handle === "pure-colour-angel-shampoo" && (
          <section className="border-t border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] py-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <p className="text-base leading-7 text-[hsl(var(--hp-ink)/0.82)]">
                Want to compare Pure with other brands? Read my{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">sulphate free shampoo guide for different hair types</Link>.
              </p>
            </div>
          </section>
        )}
        {handle === "aromaganic-curly-curl-hair-curly-hair-shampoo" && (
          <section className="border-t border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] py-10">
            <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
              <p className="text-base leading-7 text-[hsl(var(--hp-ink)/0.82)]">
                See how to pair your wash products in my{" "}
                <Link to="/blog/sulfate-free-shampoo-australia/" className="underline">sulphate free shampoo and conditioner guide</Link>.
              </p>
            </div>
          </section>
        )}

        {/* Topic cluster: services and blog posts that use/apply this product */}
        {product?.collections?.edges?.[0]?.node?.handle && (
          <RelatedContent
            topics={topicsForCollection(
              product.collections.edges[0].node.handle
            ).map((t) => t.slug)}
            show={["service", "blog"]}
            heading="Services & reading that pair with this"
            variant="editorial"
          />
        )}

        {/* Inline product share close */}
        {product && (
          <section data-product-share-close="" className="border-b border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] py-12 text-[hsl(var(--hp-ink))] lg:py-16">
            <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-[1.2fr_0.8fr] md:items-end lg:px-8">
              <div>
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">Share / Product</p>
                <h2 className="mt-3 max-w-[15ch] font-heading text-[clamp(2.35rem,4vw,4.5rem)] leading-[0.95] tracking-[-0.035em] text-[hsl(var(--hp-ink))]">Send this shelf find</h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">Share {product.title} or keep the link for later.</p>
              </div>
              <div className="md:justify-self-end">
                <SocialShareBar variant="inline" url={`https://hairpinns.com/products/${handle}`} title={product.title} />
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
      {product && activeVariant && (
        <SilentErrorBoundary>
          <StickyAddToCart
            productTitle={product.title}
            price={price}
            inStock={isAvailable}
            onAddToCart={handleAddToBag}
            threshold={500}
          />
        </SilentErrorBoundary>
      )}
    </div>
  );
};

export default ProductDetail;
