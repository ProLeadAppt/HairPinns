import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import { BUSINESS_HOURS_DISPLAY, BUSINESS_NAP } from "@/config/businessConfig";
import jenaWorkingAvif480 from "@/assets/images/jena-working-480w.avif";
import jenaWorkingAvif800 from "@/assets/images/jena-working-800w.avif";
import jenaWorkingAvif1170 from "@/assets/images/jena-working-1170w.avif";
import jenaWorkingWebp480 from "@/assets/images/jena-working-480w.webp";
import jenaWorkingWebp800 from "@/assets/images/jena-working-800w.webp";
import jenaWorkingWebp1170 from "@/assets/images/jena-working-1170w.webp";

const BookingBanner = () => {
  return (
    <section
      className="bg-[hsl(var(--hp-lavender))] py-14 sm:py-16 lg:py-20"
      aria-labelledby="salon-close-title"
      data-home-booking-close=""
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
        <div>
          <h2
            id="salon-close-title"
            className="max-w-[12ch] font-heading text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#1f1629]"
          >
            Visit the Bangor salon
          </h2>
          <p className="mt-5 max-w-xl text-base leading-[1.55] text-[#1f1629]/85">
            Book colour, cuts and Straight Up smoothing with Jena. The salon is appointment only.
          </p>
          <dl className="mt-8 space-y-4 text-base text-[#1f1629]">
            <div>
              <dt className="text-sm font-semibold text-[hsl(var(--hp-purple))]">Address</dt>
              <dd className="mt-1">{BUSINESS_NAP.address.full}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-[hsl(var(--hp-purple))]">Hours</dt>
              <dd className="mt-1">{BUSINESS_HOURS_DISPLAY.join(" · ")}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-[hsl(var(--hp-purple))]">Phone</dt>
              <dd className="mt-1">
                <a href={BUSINESS_NAP.phone.tel} className="font-semibold tabular-nums underline-offset-4 hover:underline">
                  {BUSINESS_NAP.phone.display}
                </a>
              </dd>
            </div>
          </dl>
          <a
            href={BOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackBookingClick("booking_banner", window.location.pathname)}
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white"
          >
            Book on Fresha
          </a>
        </div>
        <figure className="overflow-hidden rounded-[1.5rem]">
          <picture className="block aspect-[4/3] overflow-hidden">
            <source
              type="image/avif"
              srcSet={`${jenaWorkingAvif480} 480w, ${jenaWorkingAvif800} 800w, ${jenaWorkingAvif1170} 1170w`}
              sizes="(max-width: 1023px) calc(100vw - 3rem), 46vw"
            />
            <source
              type="image/webp"
              srcSet={`${jenaWorkingWebp480} 480w, ${jenaWorkingWebp800} 800w, ${jenaWorkingWebp1170} 1170w`}
              sizes="(max-width: 1023px) calc(100vw - 3rem), 46vw"
            />
            <img
              src={jenaWorkingWebp800}
              alt="Jena styling a client’s hair inside Hair Pinns Bangor"
              width="1170"
              height="1181"
              className="h-full w-full object-cover object-[center_45%]"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </figure>
      </div>
    </section>
  );
};

export default BookingBanner;
