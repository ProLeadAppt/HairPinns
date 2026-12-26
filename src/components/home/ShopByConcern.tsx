import { Link } from "react-router-dom";
import { homeHairGoals } from "@/data/homeHairGoals";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import useViewportImageGate from "@/hooks/useViewportImageGate";

const ShopByConcern = () => {
  const { targetRef, imagesEnabled } = useViewportImageGate<HTMLElement>();

  return (
    <section
      ref={targetRef}
      className="bg-[#fbf8fc] py-14 sm:py-16 lg:py-20"
      aria-labelledby="hair-goals-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 max-w-2xl">
          <h2
            id="hair-goals-title"
            className="font-heading text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#1f1629]"
          >
            Start with your hair goal
          </h2>
          <p className="mt-4 text-base leading-[1.55] text-[#1f1629]/80">
            Pick the result you want, then shop the salon shelf Jena uses for that hair.
          </p>
        </header>

        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {homeHairGoals.map((goal) => (
            <li key={goal.href} className="min-w-0">
              <Link
                to={goal.href}
                className="group block h-full overflow-hidden rounded-[1.25rem] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-2"
              >
                <div className="aspect-[4/5] overflow-hidden bg-[hsl(var(--hp-lavender))]">
                  <picture className="block h-full w-full">
                    <source
                      type="image/webp"
                      srcSet={imagesEnabled ? `${shopifyImageWebp(goal.image, 480)} 480w, ${shopifyImageWebp(goal.image, 720)} 720w` : undefined}
                      sizes="(max-width: 1023px) 46vw, 22vw"
                    />
                    <img
                      src={imagesEnabled ? shopifyImage(goal.image, 720) : undefined}
                      alt={goal.imageAlt}
                      width="720"
                      height="900"
                      loading="lazy"
                      decoding="async"
                      data-image-pending={imagesEnabled ? undefined : "true"}
                      className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
                    />
                  </picture>
                </div>
                <div className="p-3 sm:p-4">
                  <h3 className="font-heading text-base font-semibold leading-tight text-[#1f1629] sm:text-xl">
                    {goal.name}
                  </h3>
                  <p className="mt-2 text-sm leading-5 text-[#1f1629]/75">{goal.outcome}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <Link
          to="/collections"
          className="mt-8 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
        >
          See all hair goals
        </Link>
      </div>
    </section>
  );
};

export default ShopByConcern;
