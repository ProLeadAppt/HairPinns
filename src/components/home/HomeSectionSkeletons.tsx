const pulse = "animate-pulse bg-[hsl(var(--after-hours-plum)/0.1)]";

export const ShopByConcernSkeleton = () => (
  <section
    className="section-rhythm-md overflow-hidden bg-muted/30"
    aria-hidden="true"
    data-home-skeleton="shop-by-concern"
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className={`mb-4 h-3 w-40 ${pulse}`} />
      <div className={`mx-auto h-16 w-4/5 max-w-xl sm:h-20 ${pulse}`} />
      <div className={`mx-auto mt-4 h-12 w-full max-w-lg ${pulse}`} />
      <ul className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 sm:grid sm:grid-cols-2 sm:overflow-visible lg:grid-cols-4">
        {Array.from({ length: 7 }, (_, index) => (
          <li key={index} className="min-w-[78%] snap-start sm:min-w-0">
            <div className="aspect-[4/3] overflow-hidden bg-muted" />
            <div className="p-5">
              <div className={`h-6 w-2/3 ${pulse}`} />
              <div className={`mt-2 h-4 w-full ${pulse}`} />
              <div className={`mt-2 h-4 w-5/6 ${pulse}`} />
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8 flex justify-center">
        <div className={`h-11 w-56 ${pulse}`} />
      </div>
    </div>
  </section>
);

export const BestSellersSkeleton = () => (
  <section
    className="bg-[hsl(var(--after-hours-paper))] py-16 sm:py-20 lg:py-28"
    aria-hidden="true"
    data-home-skeleton="best-sellers"
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-12 grid gap-6 border-t border-[hsl(var(--after-hours-plum)/0.18)] pt-6 sm:mb-14 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-12">
        <div>
          <div className={`mb-5 h-3 w-36 ${pulse}`} />
          <div className={`h-16 w-4/5 max-w-xl sm:h-20 ${pulse}`} />
        </div>
        <div className={`h-16 w-full ${pulse}`} />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index}>
            <div className="aspect-square animate-pulse bg-[hsl(var(--after-hours-cream))]" />
            <div className={`mt-4 h-5 w-3/4 ${pulse}`} />
            <div className={`mt-3 h-4 w-1/3 ${pulse}`} />
            <div className={`mt-4 min-h-11 w-full ${pulse}`} />
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-end border-t border-[hsl(var(--after-hours-plum)/0.16)] pt-6">
        <div className={`h-12 w-44 ${pulse}`} />
      </div>
    </div>
  </section>
);

export const JenaPromiseSkeleton = () => (
  <section
    className="overflow-hidden bg-[hsl(var(--hp-lavender))] py-16 sm:py-20 lg:py-28"
    aria-hidden="true"
    data-home-skeleton="jena-promise"
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-12 lg:gap-y-16">
        <div className="lg:col-span-7 lg:pb-4">
          <div className={`mb-6 h-3 w-36 ${pulse}`} />
          <div className={`h-16 w-4/5 max-w-md sm:h-20 ${pulse}`} />
          <div className={`mt-7 h-20 w-full max-w-xl ${pulse}`} />
        </div>
        <div className="lg:col-span-5">
          <div className="border border-[hsl(var(--hp-purple)/0.28)] p-2 sm:p-3">
            <div className="aspect-square bg-[hsl(var(--after-hours-cream)/0.08)]" />
          </div>
          <div className={`mt-4 h-8 w-full ${pulse}`} />
        </div>
        <div className="grid gap-8 border-t border-[hsl(var(--hp-purple)/0.22)] pt-8 sm:grid-cols-3 sm:gap-6 lg:col-span-12 lg:gap-10">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index}>
              <div className={`h-3 w-8 ${pulse}`} />
              <div className={`mt-5 h-6 w-3/4 ${pulse}`} />
              <div className={`mt-3 h-16 w-full ${pulse}`} />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-5 border-t border-[hsl(var(--hp-purple)/0.22)] pt-8 sm:flex-row lg:col-span-12">
          <div className={`min-h-12 w-full sm:w-56 ${pulse}`} />
          <div className={`min-h-11 w-40 ${pulse}`} />
        </div>
      </div>
    </div>
  </section>
);

export const BlogTrioSkeleton = () => (
  <section
    className="bg-[hsl(var(--after-hours-paper))] py-16 sm:py-20 lg:py-28"
    aria-hidden="true"
    data-home-skeleton="blog-trio"
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-12 grid gap-6 border-t border-[hsl(var(--after-hours-plum)/0.2)] pt-6 lg:mb-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-12">
        <div>
          <div className={`mb-5 h-3 w-40 ${pulse}`} />
          <div className={`h-16 w-4/5 max-w-md sm:h-24 ${pulse}`} />
        </div>
        <div className={`h-20 w-full ${pulse}`} />
      </div>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="aspect-[8/5] border border-[hsl(var(--after-hours-plum)/0.18)] p-2 sm:p-3">
            <div className="h-full w-full bg-[hsl(var(--after-hours-plum)/0.08)]" />
          </div>
          <div className="border-b border-[hsl(var(--after-hours-plum)/0.22)] pb-7 pt-6">
            <div className={`h-3 w-32 ${pulse}`} />
            <div className={`mt-3 h-10 w-4/5 ${pulse}`} />
            <div className={`mt-4 h-16 w-full ${pulse}`} />
            <div className={`mt-5 h-5 w-28 ${pulse}`} />
          </div>
        </div>
        <div className="grid content-start border-t border-[hsl(var(--after-hours-plum)/0.22)] lg:col-span-5">
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 border-b border-[hsl(var(--after-hours-plum)/0.22)] py-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[11rem_minmax(0,1fr)] sm:py-7"
            >
              <div className="aspect-square border border-[hsl(var(--after-hours-plum)/0.18)] p-1.5">
                <div className="h-full w-full bg-[hsl(var(--after-hours-plum)/0.08)]" />
              </div>
              <div className="min-w-0 py-1">
                <div className={`h-3 w-24 ${pulse}`} />
                <div className={`mt-3 h-8 w-full ${pulse}`} />
                <div className={`mt-3 h-12 w-full ${pulse}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className={`mt-10 h-12 w-full lg:hidden ${pulse}`} />
    </div>
  </section>
);

export const BookingBannerSkeleton = () => (
  <section
    className="overflow-hidden bg-[hsl(var(--hp-lavender))]"
    aria-hidden="true"
    data-home-skeleton="booking-banner"
  >
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
      <div className="grid gap-10 md:landscape:grid-cols-12 md:landscape:items-stretch md:landscape:gap-0 lg:grid-cols-12 lg:items-stretch lg:gap-0">
        <div className="min-w-0 md:landscape:col-span-7 lg:col-span-7">
          <div className="border border-[hsl(var(--hp-purple)/0.25)] p-2 sm:p-3">
            <div className="aspect-[4/3] bg-[hsl(var(--after-hours-cream)/0.08)]" />
          </div>
          <div className={`h-12 w-full ${pulse}`} />
        </div>
        <div className="flex min-w-0 flex-col md:landscape:col-span-5 lg:col-span-5 lg:p-10">
          <div className={`mb-6 h-3 w-36 ${pulse}`} />
          <div className={`h-16 w-3/4 ${pulse}`} />
          <div className={`mt-7 h-16 w-full ${pulse}`} />
          <div className="mt-10 space-y-4 border-t border-[hsl(var(--hp-purple)/0.2)] pt-4">
            <div className={`h-12 w-full ${pulse}`} />
            <div className={`h-12 w-full ${pulse}`} />
            <div className={`h-12 w-full ${pulse}`} />
          </div>
          <div className={`mt-9 min-h-12 w-full sm:w-56 ${pulse}`} />
        </div>
      </div>
    </div>
  </section>
);

export const FooterSkeleton = () => (
  <footer
    className="border-t border-[hsl(var(--after-hours-copper)/0.55)] bg-[hsl(var(--hp-lavender))]"
    aria-hidden="true"
    data-home-skeleton="footer"
  >
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div className="grid gap-10 border-b border-[hsl(var(--hp-purple)/0.18)] pb-10 md:grid-cols-12 md:gap-10 lg:pb-12">
        <div className="md:col-span-5">
          <div className="h-14 w-36 bg-[hsl(var(--after-hours-plum)/0.08)]" />
          <div className={`mt-5 h-16 w-4/5 max-w-md ${pulse}`} />
          <div className={`mt-3 h-10 w-full max-w-md ${pulse}`} />
        </div>
        <div className="md:col-span-7">
          <div className={`h-3 w-40 ${pulse}`} />
          <div className={`mt-4 h-16 w-4/5 max-w-md ${pulse}`} />
          <div className={`mt-3 h-12 w-full max-w-xl ${pulse}`} />
          <div className={`mt-6 h-12 w-full max-w-2xl ${pulse}`} />
          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            <div className="space-y-3">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className={`h-11 w-40 ${pulse}`} />
              ))}
            </div>
            <div className="space-y-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className={`h-11 w-40 ${pulse}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className={`mt-8 h-28 w-full ${pulse}`} />
    </div>
  </footer>
);
