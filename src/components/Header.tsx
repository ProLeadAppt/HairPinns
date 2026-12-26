import { Menu, Search, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BOOK_CTA_LABEL, BOOK_URL, trackBookingClick, trackPromoClick } from "@/config/bookingConfig";
import { useCart } from "@/contexts/CartContext";
import { getHeaderPromotion } from "@/config/promotions";
import { usePromotionNow } from "@/hooks/use-promotion-now";

import hairPinnsLogoFull from "@/assets/images/hair-pinns-logo-full.webp";
import hairPinnsLogoCompact from "@/assets/images/hair-pinns-logo-compact.webp";

const ShopDropdown = lazy(() => import("@/components/navigation/ShopDropdown"));
const MobileMenuSheet = lazy(() => import("@/components/navigation/MobileMenuSheet"));

const NAV_ITEMS = [
  { label: "Shop", to: "/collections" },
  { label: "Straight Up Smoothing", to: "/services/smoothing/mid-length-straight-up-smoothing" },
  { label: "Salon Services", to: "/services" },
  { label: "Advice", to: "/blog" },
  { label: "About Jena", to: "/about" },
] as const;

const navLinkClass =
  "inline-flex min-h-11 items-center text-sm font-medium text-[#1f1629] transition-colors duration-fast hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-2";
const mobileNavLinkClass =
  "inline-flex min-h-12 items-center border-t border-[hsl(var(--hp-lilac))] text-lg font-medium text-[#1f1629] transition-colors duration-fast hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]";

const Header = () => {
  const { openCart, itemCount } = useCart();
  const { pathname } = useLocation();
  const [showPromo, setShowPromo] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuRequested, setMobileMenuRequested] = useState(false);
  const [showDesktopEnhancements, setShowDesktopEnhancements] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1280px)").matches
  );
  const mobileMenuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuFirstLinkRef = useRef<HTMLAnchorElement>(null);
  const mobileCartHandoffRef = useRef(false);
  const promotionNow = usePromotionNow();
  const headerPromotion = getHeaderPromotion(promotionNow);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1280px)");
    const updateDesktopEnhancements = () => setShowDesktopEnhancements(mediaQuery.matches);
    updateDesktopEnhancements();
    mediaQuery.addEventListener("change", updateDesktopEnhancements);
    return () => mediaQuery.removeEventListener("change", updateDesktopEnhancements);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const cancelPendingMenu = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", cancelPendingMenu);
    return () => window.removeEventListener("keydown", cancelPendingMenu);
  }, [mobileMenuOpen]);

  return (
    <>
      {showPromo && (
        <div className="relative min-h-11 border-b border-[hsl(var(--hp-lilac))] bg-[hsl(var(--hp-lavender))] text-[#1f1629]">
          <Link
            to={headerPromotion.href}
            data-cta="header-promo-strip"
            data-cta-placement="header_promo_strip"
            data-cta-offer={headerPromotion.id}
            onClick={() =>
              trackPromoClick("header_promo_strip", typeof window !== "undefined" ? window.location.pathname : "/")
            }
            className="flex min-h-11 items-center justify-center px-14 text-center text-[0.72rem] font-semibold tracking-[0.04em] text-[#1f1629] transition-colors duration-fast hover:text-[hsl(var(--hp-purple))] focus-visible:ring-[hsl(var(--hp-purple))] sm:text-sm"
            aria-label={`Shop the current Hair Pinns offer: ${headerPromotion.message}`}
          >
            {headerPromotion.message}
          </Link>
          <button
            type="button"
            onClick={() => setShowPromo(false)}
            className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[#1f1629] transition-colors hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]"
            aria-label="Dismiss promo banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-50 h-16 border-b border-[hsl(var(--hp-lilac))] bg-[#fbf8fc]/97 text-[#1f1629]">
        <div className="mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-full items-center gap-2 xl:gap-5">
            <Link to="/" className="inline-flex min-h-11 flex-shrink-0 items-center" aria-label="Hair Pinns home">
              <picture>
                <source media="(max-width: 640px)" srcSet={hairPinnsLogoCompact} />
                <img
                  src={hairPinnsLogoFull}
                  alt="Hair Pinns, Happy Hair Specialist"
                  className="h-10 w-auto sm:h-12 xl:h-11"
                  loading="eager"
                  decoding="async"
                  width="250"
                  height="160"
                />
              </picture>
            </Link>

            <nav className="hidden items-center gap-5 xl:flex" aria-label="Main navigation">
              {showDesktopEnhancements ? (
                <Suspense fallback={<Link to="/collections" className={navLinkClass}>Shop</Link>}>
                  <ShopDropdown />
                </Suspense>
              ) : (
                <Link to="/collections" className={navLinkClass}>Shop</Link>
              )}
              {NAV_ITEMS.slice(1).map((item) => (
                <Link key={item.to} to={item.to} className={navLinkClass}>
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto hidden flex-shrink-0 items-center gap-1 xl:flex">
              <Button asChild variant="ghost" size="icon" className="h-11 w-11 rounded-full text-[#1f1629] hover:bg-[hsl(var(--hp-lavender))]">
                <Link to="/search" aria-label="Search">
                  <Search className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(event) => openCart(event.currentTarget)}
                aria-label={itemCount > 0 ? `View cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "View cart"}
                className="relative min-h-11 rounded-full px-3 text-[#1f1629] hover:bg-[hsl(var(--hp-lavender))]"
              >
                <ShoppingCart className="h-4 w-4" />
                Cart
                {itemCount > 0 && (
                  <span aria-hidden="true" className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-1 text-[10px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Button>
              <Button asChild size="sm" className="min-h-11 rounded-full bg-[hsl(var(--hp-purple))] px-4 text-white hover:bg-[hsl(var(--brand-600))]">
                <a href={BOOK_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackBookingClick("header_desktop", window.location.pathname)}>
                  {BOOK_CTA_LABEL}
                </a>
              </Button>
            </div>

            <div className="ml-auto flex items-center xl:hidden">
              <Button asChild variant="ghost" size="icon" className="h-11 w-11 rounded-full text-[#1f1629] hover:bg-[hsl(var(--hp-lavender))]">
                <Link to="/search" aria-label="Search">
                  <Search className="h-5 w-5" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={(event) => openCart(event.currentTarget)}
                aria-label={itemCount > 0 ? `View cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "View cart"}
                className="relative h-11 w-11 rounded-full text-[#1f1629] hover:bg-[hsl(var(--hp-lavender))]"
              >
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span aria-hidden="true" className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-1 text-[10px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </Button>

              <Button
                ref={mobileMenuTriggerRef}
                variant="ghost"
                size="icon"
                className="h-11 w-11 flex-shrink-0 rounded-full text-[#1f1629] hover:bg-[hsl(var(--hp-lavender))]"
                aria-expanded={mobileMenuOpen}
                aria-haspopup="dialog"
                onClick={() => {
                  setMobileMenuRequested(true);
                  setMobileMenuOpen(true);
                }}
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Open menu</span>
              </Button>

              {mobileMenuRequested ? (
                <Suspense fallback={null}>
                  <MobileMenuSheet
                    firstLinkRef={mobileMenuFirstLinkRef}
                    open={mobileMenuOpen}
                    onOpenChange={setMobileMenuOpen}
                    onCloseAutoFocus={() => {
                      const returnTarget = mobileMenuTriggerRef.current || undefined;
                      if (mobileCartHandoffRef.current) {
                        mobileCartHandoffRef.current = false;
                        openCart(returnTarget);
                        return;
                      }
                      returnTarget?.focus();
                    }}
                  >
                    <nav className="mt-2" aria-label="Mobile navigation">
                      {NAV_ITEMS.map((item, index) => (
                        <Link
                          key={item.to}
                          ref={index === 0 ? mobileMenuFirstLinkRef : undefined}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={mobileNavLinkClass}
                        >
                          {item.label}
                        </Link>
                      ))}
                      <div className="mt-7 grid gap-3">
                        <Button
                          variant="default"
                          size="lg"
                          className="min-h-11 w-full justify-center rounded-full bg-[hsl(var(--hp-purple))] text-white"
                          onClick={() => {
                            mobileCartHandoffRef.current = true;
                            setMobileMenuOpen(false);
                          }}
                        >
                          <ShoppingCart className="h-5 w-5" />
                          Cart
                        </Button>
                        <Button asChild variant="outline" size="lg" className="min-h-11 w-full rounded-full border-[hsl(var(--hp-purple))] bg-transparent text-[#1f1629]">
                          <a href={BOOK_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackBookingClick("header_mobile", window.location.pathname)}>
                            {BOOK_CTA_LABEL}
                          </a>
                        </Button>
                      </div>
                    </nav>
                  </MobileMenuSheet>
                </Suspense>
              ) : null}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
