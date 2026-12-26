import { Link } from "react-router-dom";
import jenaFounderAvif540 from "@/assets/images/jena-founder-540w.avif";
import jenaFounderAvif1080 from "@/assets/images/jena-founder-1080w.avif";
import jenaFounderWebp540 from "@/assets/images/jena-founder-540w.webp";
import jenaFounderWebp1080 from "@/assets/images/jena-founder-1080w.webp";

const JenaPromise = () => {
  return (
    <section
      className="bg-white py-14 sm:py-16 lg:py-20"
      aria-labelledby="jena-proof-title"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
        <figure className="overflow-hidden rounded-[1.5rem]">
          <picture className="block aspect-[4/5] overflow-hidden bg-[hsl(var(--hp-lavender))]">
            <source
              type="image/avif"
              srcSet={`${jenaFounderAvif540} 540w, ${jenaFounderAvif1080} 1080w`}
              sizes="(max-width: 1023px) calc(100vw - 3rem), 42vw"
            />
            <source
              type="image/webp"
              srcSet={`${jenaFounderWebp540} 540w, ${jenaFounderWebp1080} 1080w`}
              sizes="(max-width: 1023px) calc(100vw - 3rem), 42vw"
            />
            <img
              src={jenaFounderWebp1080}
              alt="Jena, owner and hairdresser at Hair Pinns in Bangor"
              width="1080"
              height="1080"
              className="h-full w-full object-cover object-[center_42%]"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </figure>
        <div>
          <h2
            id="jena-proof-title"
            className="max-w-[14ch] font-heading text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#1f1629]"
          >
            Behind the chair since 2009
          </h2>
          <p className="mt-5 max-w-xl text-base leading-[1.55] text-[#1f1629]/85">
            Jena Pinn runs Hair Pinns as a one-on-one salon in Bangor, Sutherland Shire. She chooses Juuce, Pure Organic, QIQI and Wet Brush hair care because she uses it on client hair first.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/collections"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white"
            >
              Shop the shelf
            </Link>
            <Link
              to="/about"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-[#1f1629]"
            >
              Read Jena&apos;s story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default JenaPromise;
