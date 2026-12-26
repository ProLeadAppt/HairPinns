import { useEffect, useState } from "react";
import { BookOpen, CalendarCheck, Scissors, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import { useFloatingActions } from "@/contexts/FloatingActionsContext";

const actionClass =
  "inline-flex min-h-12 flex-1 flex-col items-center justify-center gap-1 px-1 text-[0.7rem] font-semibold text-[#1f1629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]";

/**
 * Mobile quick-action bar with four thumb-friendly destinations.
 */
const StickyBookBar = () => {
  const [passedScrollThreshold, setPassedScrollThreshold] = useState(false);
  const { dockBlocked, dockRef, setDockVisible } = useFloatingActions();
  const visible = passedScrollThreshold && !dockBlocked;

  useEffect(() => {
    if (typeof window === "undefined") return;

    let frame = 0;
    const updateScrollThreshold = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        setPassedScrollThreshold(window.scrollY > 400);
      });
    };

    updateScrollThreshold();
    window.addEventListener("scroll", updateScrollThreshold, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateScrollThreshold);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    setDockVisible(visible);
    return () => setDockVisible(false);
  }, [setDockVisible, visible]);

  if (!visible) return null;

  return (
    <div
      ref={dockRef}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[hsl(var(--hp-lilac))] bg-[#fbf8fc]/97 text-[#1f1629] backdrop-blur lg:hidden"
      role="region"
      aria-label="Quick shop bar"
      data-mobile-action-dock=""
    >
      <nav
        className="mx-auto grid max-w-7xl grid-cols-4 px-1 pt-1.5 [padding-bottom:calc(0.5rem+env(safe-area-inset-bottom))]"
        aria-label="Shop, Straight Up, Advice, and Book"
      >
        <Link
          to="/collections"
          className={actionClass}
          aria-label="Shop"
          onClick={() => {
            if (typeof window !== "undefined" && (window as any).dataLayer) {
              (window as any).dataLayer.push({
                event: "shop_click",
                location: "sticky_bar_mobile",
                cta: "shop_all",
              });
            }
          }}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Shop</span>
        </Link>
        <Link to="/straight-up-smoothing" className={actionClass} aria-label="Straight Up">
          <Scissors className="h-4 w-4" />
          <span>Straight Up</span>
        </Link>
        <Link to="/blog" className={actionClass} aria-label="Advice">
          <BookOpen className="h-4 w-4" />
          <span>Advice</span>
        </Link>
        <a
          href={BOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`${actionClass} text-[hsl(var(--hp-purple))]`}
          aria-label="Book salon appointment (opens in new tab)"
          onClick={() => trackBookingClick("sticky_bar_mobile_secondary", window.location.pathname)}
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book</span>
        </a>
      </nav>
    </div>
  );
};

export default StickyBookBar;
