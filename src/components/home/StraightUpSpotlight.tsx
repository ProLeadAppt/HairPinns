import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import useViewportImageGate from "@/hooks/useViewportImageGate";
import beforePhoto from "@/assets/blog/straight-up-before-1200.webp";
import afterPhoto from "@/assets/blog/straight-up-after-1200.webp";

const STRAIGHT_UP_HREF = "/services/smoothing/mid-length-straight-up-smoothing";

const prices = [
  { label: "Teens", detail: "from A$289" },
  { label: "Mid-length", detail: "A$339" },
  { label: "Long", detail: "A$362" },
] as const;

const StraightUpSpotlight = () => {
  const { targetRef, imagesEnabled } = useViewportImageGate<HTMLElement>();

  return (
    <section
      ref={targetRef}
      aria-labelledby="straight-up-spotlight-title"
      className="bg-[hsl(var(--hp-lavender))] py-14 text-[hsl(var(--hp-ink))] sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16 lg:px-8">
        <div>
          <p className="mb-4 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--hp-purple))]">
            Straight Up Smoothing
          </p>
          <h2
            id="straight-up-spotlight-title"
            className="max-w-[14ch] font-heading text-[clamp(2.2rem,6vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
          >
            Jena&apos;s signature QIQI smoothing.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[hsl(var(--hp-ink)/0.84)]">
            Straight Up simply grows out, with no harsh regrowth line. It suits all hair types, and the visit is about 2 hours.
          </p>

          <dl className="mt-7 grid grid-cols-3 gap-3 border-y border-[hsl(var(--hp-lilac))] py-4">
            {prices.map((price) => (
              <div key={price.label}>
                <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--hp-purple))]">
                  {price.label}
                </dt>
                <dd className="mt-1 font-heading text-xl text-[hsl(var(--hp-ink))] sm:text-2xl">
                  {price.detail}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button
              asChild
              size="lg"
              className="min-h-12 rounded-[2px] border-0 !bg-[hsl(var(--hp-purple))] px-5 text-[0.82rem] font-semibold !text-white shadow-none hover:!bg-[hsl(var(--brand-600))] sm:px-7"
            >
              <Link to={STRAIGHT_UP_HREF}>See the treatment</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="min-h-12 rounded-[2px] border-[hsl(var(--hp-purple))] bg-transparent px-5 text-[0.82rem] font-semibold text-[hsl(var(--hp-ink))] shadow-none hover:bg-[hsl(var(--hp-purple))] hover:text-white sm:px-7"
            >
              <a
                href={BOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackBookingClick("home_straight_up", window.location.pathname)}
              >
                Book now
              </a>
            </Button>
          </div>

          <p className="mt-5 text-sm leading-6">
            <Link
              to="/collections/qiqi"
              className="font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
            >
              Shop QIQI home care
            </Link>
          </p>
        </div>

        <figure className="m-0">
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {[
              {
                src: beforePhoto,
                alt: "Long brunette hair from behind before a Straight Up smoothing treatment at Hair Pinns, with frizz and wave visible",
                label: "Before",
                width: 1000,
                height: 1333,
              },
              {
                src: afterPhoto,
                alt: "The same long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy",
                label: "After",
                width: 1000,
                height: 886,
              },
            ].map((image) => (
              <div key={image.label} className="overflow-hidden bg-white">
                <img
                  src={imagesEnabled ? image.src : undefined}
                  alt={image.alt}
                  className="aspect-[3/4] h-full w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                  width={image.width}
                  height={image.height}
                  data-image-pending={imagesEnabled ? undefined : "true"}
                />
                <p className="px-3 py-2 text-sm font-semibold text-[hsl(var(--hp-ink))]">{image.label}</p>
              </div>
            ))}
          </div>
          <figcaption className="mt-3 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">
            Before and after Straight Up smoothing at Hair Pinns. The hair is shown from behind.
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default StraightUpSpotlight;
