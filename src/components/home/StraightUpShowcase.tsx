import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import beforePhoto from "@/assets/blog/straight-up-before-1200.webp";
import afterPhoto from "@/assets/blog/straight-up-after-1200.webp";

const StraightUpShowcase = () => {
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const labelId = useId();

  const updatePosition = useCallback((clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setPosition(Math.round(pct));
  }, []);

  useEffect(() => {
    const onMove = (event: MouseEvent | TouchEvent) => {
      if (!draggingRef.current) return;
      const clientX = "touches" in event ? event.touches[0]?.clientX ?? 0 : event.clientX;
      updatePosition(clientX);
    };
    const onUp = () => {
      draggingRef.current = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("mouseup", onUp);
    window.addEventListener("touchend", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("touchend", onUp);
    };
  }, [updatePosition]);

  return (
    <section
      className="bg-[#fbf8fc] py-16 sm:py-20 lg:py-28"
      aria-labelledby="straight-up-title"
      data-home-straight-up=""
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-16 lg:px-8">
        <div>
          <h2
            id="straight-up-title"
            className="max-w-[12ch] font-heading text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#1f1629]"
          >
            Straight Up smoothing with QIQI
          </h2>
          <p className="mt-5 max-w-xl text-base leading-[1.55] text-[#1f1629]/85">
            Straight Up is Jena&apos;s QIQI smoothing service in Bangor. It grows out cleanly with no harsh regrowth line, and the visit is about 2 hours.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-3 gap-y-2 text-sm tabular-nums text-[#1f1629]">
            <li>Teens from A$289</li>
            <li aria-hidden="true">·</li>
            <li>Mid-Length A$339</li>
            <li aria-hidden="true">·</li>
            <li>Long A$362</li>
            <li aria-hidden="true">·</li>
            <li>About 2 hours</li>
            <li aria-hidden="true">·</li>
            <li>Grows out cleanly with no harsh regrowth line</li>
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href={BOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackBookingClick("home_straight_up", window.location.pathname)}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white hover:bg-[hsl(var(--brand-600))]"
            >
              Book Straight Up
            </a>
            <Link
              to="/services/smoothing/mid-length-straight-up-smoothing"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-[#1f1629] hover:bg-[hsl(var(--hp-lavender))]"
            >
              See full treatment details
            </Link>
          </div>
          <Link
            to="/collections/qiqi"
            className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
          >
            Shop QIQI home care
          </Link>
        </div>

        <div>
          <div
            ref={containerRef}
            className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[hsl(var(--hp-lavender))] sm:aspect-[5/4] lg:aspect-[4/5]"
            onMouseDown={(event) => {
              draggingRef.current = true;
              updatePosition(event.clientX);
            }}
            onTouchStart={(event) => {
              draggingRef.current = true;
              updatePosition(event.touches[0]?.clientX ?? 0);
            }}
          >
            <img
              src={afterPhoto}
              alt="The same long brunette hair from behind after Straight Up smoothing at Hair Pinns, sleek and glossy"
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              decoding="async"
              width="1000"
              height="886"
            />
            <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
              <img
                src={beforePhoto}
                alt="Long brunette hair from behind before a Straight Up smoothing treatment at Hair Pinns, with frizz and wave visible"
                className="h-full max-w-none object-cover"
                style={{ width: containerRef.current?.clientWidth || "100%" }}
                loading="lazy"
                decoding="async"
                width="1000"
                height="1333"
              />
            </div>
            <div
              className="absolute inset-y-0 z-10 w-0.5 bg-white"
              style={{ left: `${position}%` }}
              aria-hidden="true"
            />
            <button
              type="button"
              role="slider"
              aria-labelledby={labelId}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={position}
              aria-valuetext={`${position} percent before`}
              className="absolute top-1/2 z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#1f1629] shadow-none ring-1 ring-[#1f1629]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]"
              style={{ left: `${position}%` }}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  setPosition((value) => Math.max(0, value - 4));
                }
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  setPosition((value) => Math.min(100, value + 4));
                }
                if (event.key === "Home") {
                  event.preventDefault();
                  setPosition(0);
                }
                if (event.key === "End") {
                  event.preventDefault();
                  setPosition(100);
                }
              }}
            >
              <span className="sr-only" id={labelId}>
                Compare Straight Up before and after
              </span>
              <span aria-hidden="true" className="text-lg leading-none">
                ↔
              </span>
            </button>
            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#1f1629]">
              Before
            </span>
            <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#1f1629]">
              After
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StraightUpShowcase;
