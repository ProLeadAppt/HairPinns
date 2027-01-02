import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import useViewportImageGate from "@/hooks/useViewportImageGate";
import { getActiveBoxingDayPromotion } from "@/config/promotions";
import { usePromotionNow } from "@/hooks/use-promotion-now";

const picks = [
  {
    title: "Juuce Hair Care",
    detail: "Mix Juuce shampoo, conditioner and styling into your four.",
    href: "/collections/juuce-botanicals",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Juuce-091.jpg?v=1747026587",
    action: "Shop Juuce",
  },
  {
    title: "Pure Organic Hair Care",
    detail: "Certified organic Pure care for wash day and leave-in routines.",
    href: "/collections/pure-certified-organic-hair-care",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/files/Pure-034.jpg?v=1744176510",
    action: "Shop Pure",
  },
  {
    title: "Wet Brush Detanglers",
    detail: "Detangling brushes for wet or dry hair, ready to add to your cart.",
    href: "/collections/wet-brush-detanglers",
    image: "https://cdn.shopify.com/s/files/1/0691/6079/6341/collections/Wet_Brush_Detanglers.jpg?v=1795045704",
    action: "Shop Wet Brushes",
  },
] as const;

const BoxingDaySale = () => {
  const { targetRef, imagesEnabled } = useViewportImageGate<HTMLElement>();
  const sizes = "(max-width: 639px) 28vw, (max-width: 1023px) 30vw, 24vw";
  const now = usePromotionNow();
  if (!getActiveBoxingDayPromotion(now)) return null;

  return (
    <section
      id="boxing-day-sale"
      data-boxing-day-sale=""
      ref={targetRef}
      aria-labelledby="boxing-day-sale-title"
      className="bg-[hsl(var(--hp-lavender))] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-end">
          <div>
            <p className="mb-3 text-sm font-semibold text-[hsl(var(--hp-purple))]">Boxing Day Sale</p>
            <h2
              id="boxing-day-sale-title"
              className="font-heading text-[clamp(2.1rem,5vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#1f1629]"
            >
              Buy 3, Get 1 Free.
            </h2>
          </div>
          <div>
            <p className="max-w-md text-base leading-[1.55] text-[#1f1629]/85">
              Mix any 4 eligible hair care favourites and the lowest-priced item is automatically free at checkout.
            </p>
            <details className="mt-3 max-w-md">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline">
                See exclusions
              </summary>
              <p className="mt-2 text-sm leading-6 text-[#1f1629]/70">
                Includes single products, Poppet Locks and hair accessories. Excludes gift cards, Perfect Pony Duo and haircare packs, bundles and sets.
              </p>
            </details>
          </div>
        </header>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          {picks.map((pick) => (
            <article key={pick.href} className="group flex min-w-0 flex-row overflow-hidden rounded-[1.25rem] bg-white sm:flex-col">
              <Link
                to={pick.href}
                className="block w-[6.75rem] shrink-0 overflow-hidden bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[hsl(var(--hp-purple))] sm:aspect-square sm:w-full"
                aria-label={pick.action}
              >
                <picture className="block h-full w-full">
                  <source
                    type="image/webp"
                    srcSet={imagesEnabled ? [320, 480, 800].map((w) => shopifyImageWebp(pick.image, w) + " " + w + "w").join(", ") : undefined}
                    sizes={sizes}
                  />
                  <img
                    src={imagesEnabled ? shopifyImage(pick.image, 480) : undefined}
                    alt={pick.title}
                    loading="lazy"
                    decoding="async"
                    width="600"
                    height="600"
                    data-image-pending={imagesEnabled ? undefined : "true"}
                    className="h-full w-full object-contain p-2 transition-transform motion-safe:group-hover:scale-[1.02] sm:p-4"
                  />
                </picture>
              </Link>
              <div className="flex min-w-0 flex-1 flex-col justify-center p-3 sm:p-5">
                <h3 className="font-heading text-base font-semibold leading-tight text-[#1f1629] sm:text-lg">{pick.title}</h3>
                <p className="mt-1 hidden text-sm leading-6 text-[#1f1629]/80 sm:mt-3 sm:block">{pick.detail}</p>
                <Link
                  to={pick.href}
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] hover:underline sm:mt-auto"
                >
                  {pick.action}
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <Button
            asChild
            size="lg"
            className="min-h-12 rounded-full border-0 !bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold !text-white shadow-none hover:!bg-[hsl(var(--brand-600))]"
          >
            <Link to="/collections">Shop the Boxing Day sale</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BoxingDaySale;
