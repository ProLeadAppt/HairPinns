import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import HeroTrustBar from "@/components/home/HeroTrustBar";
import heroJournalMobileAvif640 from "@/assets/images/hero-journal-mobile-640w.avif";
import heroJournalAvif640 from "@/assets/images/hero-journal-640w.avif";
import heroJournalAvif1280 from "@/assets/images/hero-journal-1280w.avif";
import heroJournalAvif1440 from "@/assets/images/hero-journal-1440w.avif";
import heroJournalMobileWebp640 from "@/assets/images/hero-journal-mobile-640w.webp";
import heroJournalWebp640 from "@/assets/images/hero-journal-640w.webp";
import heroJournalWebp1280 from "@/assets/images/hero-journal-1280w.webp";
import heroJournalWebp1440 from "@/assets/images/hero-journal-1440w.webp";

const HeroHome = () => (
  <section
    className="relative overflow-hidden bg-[hsl(var(--hp-lavender))]"
    data-home-hero=""
  >
    <div className="grid lg:min-h-[min(78svh,50rem)] lg:grid-cols-[minmax(0,54%)_minmax(0,46%)]">
      <div className="order-1 flex items-center px-4 pb-8 pt-6 sm:px-6 sm:py-12 lg:px-[clamp(2.5rem,4.5vw,4.5rem)] lg:py-14">
        <div className="max-w-[46rem]">
          <HeroTrustBar />

          <h1
            className="m-0 max-w-[18ch] text-balance font-heading text-[clamp(2.05rem,8.6vw,2.7rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#1f1629] sm:max-w-[22ch] sm:text-[clamp(2.7rem,4.6vw,4.15rem)] sm:leading-[0.98] lg:max-w-none lg:text-[clamp(3.15rem,3.7vw,3.65rem)] lg:text-wrap"
          >
            Salon Hair Care & QIQI Smoothing in Bangor, Shipped Australia-Wide.
          </h1>

          <p className="mt-5 max-w-[36rem] text-base leading-[1.55] text-[#1f1629] sm:mt-7 sm:text-[1.05rem]">
            Hair Pinns is Jena Pinn&apos;s one-on-one salon in Bangor and online store for Juuce, Pure Organic, QIQI and Wet Brush, shipped Australia-wide.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button
              asChild
              size="lg"
              className="min-h-12 w-full rounded-full border-0 !bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold !text-white shadow-none transition-colors hover:!bg-[hsl(var(--brand-600))] sm:w-auto"
            >
              <Link
                to="/collections"
                onClick={() => {
                  if (typeof window !== "undefined" && (window as Window & { dataLayer?: unknown[] }).dataLayer) {
                    (window as Window & { dataLayer: unknown[] }).dataLayer.push({
                      event: "shop_click",
                      location: "hero_home",
                      cta: "shop_hair_care",
                    });
                  }
                }}
              >
                Shop hair care
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="min-h-12 w-full rounded-full border-[hsl(var(--hp-purple))] bg-transparent px-6 text-sm font-semibold text-[#1f1629] shadow-none hover:bg-[hsl(var(--hp-purple))] hover:text-white sm:w-auto"
            >
              <a
                href={BOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackBookingClick("hero_home_secondary", window.location.pathname)}
              >
                Book Bangor salon
              </a>
            </Button>
          </div>
        </div>
      </div>

      <div className="order-2 relative min-h-[18rem] overflow-hidden sm:min-h-[22rem] lg:min-h-full">
        <picture>
          <source media="(max-width: 767px)" type="image/avif" srcSet={heroJournalMobileAvif640} />
          <source
            type="image/avif"
            srcSet={`${heroJournalAvif640} 640w, ${heroJournalAvif1280} 1280w, ${heroJournalAvif1440} 1440w`}
            sizes="(max-width: 1023px) 100vw, 52vw"
          />
          <source media="(max-width: 767px)" type="image/webp" srcSet={heroJournalMobileWebp640} />
          <source
            type="image/webp"
            srcSet={`${heroJournalWebp640} 640w, ${heroJournalWebp1280} 1280w, ${heroJournalWebp1440} 1440w`}
            sizes="(max-width: 1023px) 100vw, 52vw"
          />
          <img
            src={heroJournalWebp1280}
            alt="Glossy salon hair finished at Hair Pinns in Bangor"
            className="hero-settle absolute inset-0 h-full w-full object-cover object-[center_42%]"
            loading="eager"
            fetchpriority="high"
            decoding="async"
            width="1440"
            height="1755"
          />
        </picture>
      </div>
    </div>
  </section>
);

export default HeroHome;
