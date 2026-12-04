import { Link } from "react-router-dom";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import useViewportImageGate from "@/hooks/useViewportImageGate";

// Real product links and catalogue photographs. Product pages own live price,
// variant and availability; this editorial shelf never promises price or stock.
const picks = [
  {
    label: "01 / The tote pack",
    title: "Juuce Christmas Tote Pack",
    detail: "Shampoo, conditioner and styling favourites, with a quilted tote.",
    href: "/products/juuce-christmas-tote-pack-hydrate",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/20868.jpg?v=1795215641",
    action: "Explore the tote pack",
  },
  {
    label: "02 / The trios",
    title: "Juuce Christmas Trio Packs",
    detail: "A salon-picked gift idea for someone’s everyday hair routine.",
    href: "/products/christmas-packs",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/45EBC6C3-3B1C-423A-BD95-B575FC219C9C.png?v=1789202375",
    action: "Shop the trios",
  },
  {
    label: "03 / The blow-dry",
    title: "Brushworx Mystique Round Brush",
    detail: "Find the round brush size for your blow-dry and styling routine.",
    href: "/products/brushworx-mystique-round-brush",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/20882.jpg?v=1794968199",
    action: "Choose your round brush",
  },
  {
    label: "04 / The detangler",
    title: "Wet Brush Original Detangler",
    detail: "Explore an everyday detangling brush for wet or dry hair.",
    href: "/products/wet-brush-original-detangler",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/OIP_2fa3eb8d-af15-49d8-a780-beeb9efee9e1.jpg?v=1752643235",
    action: "View the Wet Brush",
  },
] as const;

const SeasonalShopEdit = () => {
  const { targetRef, imagesEnabled } = useViewportImageGate<HTMLElement>();
  const sizes = "(max-width: 639px) 45vw, (max-width: 1023px) 44vw, 24vw";

  return (
    <section id="seasonal-shop" ref={targetRef} aria-labelledby="seasonal-shop-title" className="bg-[hsl(var(--hp-lavender))] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 grid gap-4 border-t border-[hsl(var(--hp-ink)/0.15)] pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end">
          <div>
            <p className="mb-3 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--hp-purple))]">The December shop edit</p>
            <h2 id="seasonal-shop-title" className="font-heading text-[clamp(2.25rem,5vw,4.5rem)] leading-[1.03] tracking-[-0.035em] text-[hsl(var(--hp-ink))]">Give good hair days.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[hsl(var(--hp-ink)/0.85)] sm:text-base">Christmas packs for gifting, brushes for better everyday styling. Start with these four picks from Jena’s shelf.</p>
        </header>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {picks.map((pick) => (
            <article key={pick.href} className="group flex min-w-0 flex-col border border-[hsl(var(--hp-lilac))] bg-white">
              <Link to={pick.href} className="block aspect-square overflow-hidden bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[hsl(var(--hp-purple))]" aria-label={pick.action}>
                <picture className="block h-full w-full">
                  <source type="image/webp" srcSet={imagesEnabled ? [320, 480, 800].map((w) => shopifyImageWebp(pick.image, w) + " " + w + "w").join(", ") : undefined} sizes={sizes} />
                  <img src={imagesEnabled ? shopifyImage(pick.image, 480) : undefined} alt={pick.title} loading="lazy" decoding="async" width="600" height="600" data-image-pending={imagesEnabled ? undefined : "true"} className="h-full w-full object-contain p-3 transition-transform motion-safe:group-hover:scale-[1.025] sm:p-4" />
                </picture>
              </Link>
              <div className="flex flex-1 flex-col p-3 sm:p-5">
                <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.1em] text-[hsl(var(--hp-purple))]">{pick.label}</p>
                <h3 className="font-heading text-base font-semibold leading-tight text-[hsl(var(--hp-ink))] sm:text-xl">{pick.title}</h3>
                <p className="my-3 text-xs leading-5 text-[hsl(var(--hp-ink)/0.85)] sm:text-sm sm:leading-6">{pick.detail}</p>
                <Link to={pick.href} className="mt-auto flex min-h-11 items-center justify-between gap-2 border-t border-[hsl(var(--hp-lilac))] pt-2 text-xs font-semibold leading-tight text-[hsl(var(--hp-purple))] hover:underline focus-visible:outline-2 focus-visible:outline-[hsl(var(--hp-purple))] sm:text-sm">{pick.action}<span aria-hidden="true">→</span></Link>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-[hsl(var(--hp-ink)/0.15)] pt-4">
          <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[hsl(var(--hp-purple))] underline underline-offset-4" to="/collections/haircare-bundles-gift-sets">All bundles &amp; gifts <span aria-hidden="true">→</span></Link>
          <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[hsl(var(--hp-purple))] underline underline-offset-4" to="/collections/hair-tools-brushes">All tools &amp; brushes <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </section>
  );
};

export default SeasonalShopEdit;
