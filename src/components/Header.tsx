import { Menu, Calendar, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { BOOK_CTA_LABEL, BOOK_URL, trackBookingClick, trackPromoClick } from "@/config/bookingConfig";
import { useCart } from "@/contexts/CartContext";
import { SHOP_TAXONOMY } from "@/config/commerceNavigation";
import { blogTopicNav } from "@/data/blogTopics";
import { getHeaderPromotion } from "@/config/promotions";
import { usePromotionNow } from "@/hooks/use-promotion-now";

import hairPinnsLogoFull from "@/assets/images/hair-pinns-logo-full.webp";
import hairPinnsLogoCompact from "@/assets/images/hair-pinns-logo-compact.webp";

const ProductSearch = lazy(() => import("@/components/product/ProductSearch"));
const ShopDropdown = lazy(() => import("@/components/navigation/ShopDropdown"));
const MobileMenuSheet = lazy(() => import("@/components/navigation/MobileMenuSheet"));

const navLinkClass = "inline-flex min-h-11 items-center text-sm font-medium text-[hsl(var(--hp-ink))] transition-colors duration-fast hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2";
const mobileNavLinkClass = "inline-flex min-h-11 items-center border-t border-[hsl(var(--after-hours-plum)/0.16)] text-lg font-medium text-[hsl(var(--hp-ink))] transition-colors duration-fast hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

const Header = () => {
  const { openCart, itemCount } = useCart();
  const { pathname } = useLocation();
  const [showPromo, setShowPromo] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [guidesOpen, setGuidesOpen] = useState(false);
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
        <div className="relative min-h-11 border-b border-[hsl(var(--after-hours-copper)/0.5)] bg-[hsl(var(--hp-lavender))] text-[hsl(var(--hp-ink))]">
          <Link
            to={headerPromotion.href}
            data-cta="header-promo-strip"
            data-cta-placement="header_promo_strip"
            data-cta-offer={headerPromotion.id}
            onClick={() =>
              trackPromoClick("header_promo_strip", typeof window !== "undefined" ? window.location.pathname : "/")
            }
            className="flex min-h-11 items-center justify-center px-14 text-center text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--hp-ink))] transition-colors duration-fast hover:text-brand-500 focus-visible:ring-brand-500"
            aria-label={`Shop the current Hair Pinns offer: ${headerPromotion.message}`}
          >
            {headerPromotion.message}
          </Link>
          <button
            type="button"
            onClick={() => setShowPromo(false)}
            className="absolute right-1 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center text-[hsl(var(--hp-ink))] transition-colors hover:text-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="Dismiss promo banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <header className="sticky top-0 z-50 h-16 border-b border-[hsl(var(--after-hours-plum)/0.16)] bg-[hsl(var(--after-hours-cream)/0.97)] text-[hsl(var(--hp-ink))] backdrop-blur-sm">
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
              <div className="relative" onMouseEnter={() => setGuidesOpen(true)} onMouseLeave={() => setGuidesOpen(false)}>
                <Link to="/blog" className={navLinkClass} aria-expanded={guidesOpen} onFocus={() => setGuidesOpen(true)}>Advice</Link>
                {guidesOpen ? (
                  <div className="absolute left-0 top-full z-40 w-72 border border-[hsl(var(--hp-ink)/0.12)] bg-[hsl(var(--hp-lavender))] p-3 shadow-none">
                    <Link to="/blog" className="flex min-h-11 items-center px-2 text-sm font-semibold" onClick={() => setGuidesOpen(false)}>All advice</Link>
                    {blogTopicNav.map((topic) => (
                      <Link key={topic.slug} to={`/blog/topic/${topic.slug}`} className="flex min-h-11 items-center px-2 text-sm" onClick={() => setGuidesOpen(false)}>
                        {topic.title}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
              <Link to="/about" className={navLinkClass}>About Jena</Link>
              <Link to="/services" className={navLinkClass}>Salon</Link>
              <Link to="/services/smoothing/mid-length-straight-up-smoothing" className={navLinkClass}>Straight Up Smoothing</Link>
              <Link to="/contact" className={navLinkClass}>Contact</Link>
            </nav>

            <div className="mx-3 hidden min-w-0 max-w-[18rem] flex-1 xl:block 2xl:max-w-sm [&_input]:h-11 [&_input]:rounded-none [&_input]:border-[hsl(var(--after-hours-plum)/0.28)] [&_input]:bg-transparent [&_input]:text-[hsl(var(--hp-ink))]">
              {showDesktopEnhancements ? (
                <Suspense fallback={<div className="flex h-11 items-center border border-[hsl(var(--after-hours-plum)/0.28)] px-3 text-sm text-[hsl(var(--hp-ink)/0.58)]">Search products and articles...</div>}>
                  <ProductSearch placeholder="Search products and articles..." maxResults={6} />
                </Suspense>
              ) : null}
            </div>

            <div className="ml-auto hidden flex-shrink-0 items-center gap-2 xl:flex">
              <Button
                variant="ghost"
                size="sm"
                onClick={(event) => openCart(event.currentTarget)}
                aria-label={itemCount > 0 ? `View cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "View cart"}
                className="relative min-h-11 rounded-none px-3 text-[hsl(var(--hp-ink))] hover:bg-[hsl(var(--after-hours-plum)/0.07)]"
              >
                <ShoppingCart className="h-4 w-4" />
                Cart
                {itemCount > 0 && (
                  <span aria-hidden="true" className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center bg-[hsl(var(--after-hours-plum))] px-1 text-[10px] font-bold text-[hsl(var(--after-hours-cream))]">
                    {itemCount}
                  </span>
                )}
              </Button>
              <Button asChild variant="outline" size="sm" className="min-h-11 rounded-none border-[hsl(var(--after-hours-copper))] bg-transparent px-4 text-[hsl(var(--hp-ink))] hover:bg-[hsl(var(--after-hours-plum))] hover:text-white">
                <a href={BOOK_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackBookingClick("header_desktop", window.location.pathname)}>
                  <Calendar className="h-4 w-4" />
                  {BOOK_CTA_LABEL}
                </a>
              </Button>
            </div>

            <div className="ml-auto flex items-center xl:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={(event) => openCart(event.currentTarget)}
                aria-label={itemCount > 0 ? `View cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "View cart"}
                className="relative h-11 w-11 rounded-none text-[hsl(var(--hp-ink))] hover:bg-[hsl(var(--after-hours-plum)/0.07)]"
              >
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span aria-hidden="true" className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center bg-[hsl(var(--after-hours-plum))] px-1 text-[10px] font-bold text-[hsl(var(--after-hours-cream))]">
                    {itemCount}
                  </span>
                )}
              </Button>

              <Button
                ref={mobileMenuTriggerRef}
                variant="ghost"
                size="icon"
                className="h-11 w-11 flex-shrink-0 rounded-none text-[hsl(var(--hp-ink))] hover:bg-[hsl(var(--after-hours-plum)/0.07)]"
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
                    <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--after-hours-copper))]">Hair Pinns / Menu</p>
                    <nav className="mt-6" aria-label="Mobile navigation">
                      <div className="mb-6 [&_input]:h-11 [&_input]:rounded-none [&_input]:border-[hsl(var(--after-hours-plum)/0.28)] [&_input]:bg-transparent">
                        {mobileMenuOpen ? (
                          <Suspense fallback={<div className="flex h-11 items-center border border-[hsl(var(--after-hours-plum)/0.28)] px-3 text-sm text-[hsl(var(--hp-ink)/0.58)]">Search products and articles...</div>}>
                            <ProductSearch placeholder="Search shop and advice" maxResults={5} />
                          </Suspense>
                        ) : null}
                      </div>

                      <Link ref={mobileMenuFirstLinkRef} to="/collections" onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center font-heading text-2xl text-[hsl(var(--hp-ink))] hover:text-brand-600">
                        Shop all products
                      </Link>
                      <div className="mt-5 space-y-5" aria-label="Shop categories">
                        {SHOP_TAXONOMY.map((group) => (
                          <div key={group.id}>
                            <p className="text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--hp-ink)/0.7)]">Shop by {group.label.toLowerCase()}</p>
                            <div className="mt-2 grid grid-cols-2 border-t border-[hsl(var(--after-hours-plum)/0.18)]">
                              {(group.id === "brand" ? group.destinations : group.destinations.slice(0, 4)).map((destination, index) => (
                                <Link
                                  key={destination.handle}
                                  to={destination.href}
                                  onClick={() => setMobileMenuOpen(false)}
                                  aria-label={`Shop ${destination.name.toLowerCase()}`}
                                  className="inline-flex min-h-11 items-center border-b border-[hsl(var(--after-hours-plum)/0.18)] pr-2 text-sm font-medium text-[hsl(var(--hp-ink))] transition-colors hover:text-brand-600 even:pl-3"
                                >
                                  <span className="mr-2 text-[0.62rem] text-[hsl(var(--after-hours-copper))]">{String(index + 1).padStart(2, "0")}</span>
                                  {destination.shortName}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-7 flex flex-col border-b border-[hsl(var(--after-hours-plum)/0.16)]">
                        <Link to="/blog" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass}>Advice</Link>
                        <div className="grid grid-cols-1 border-b border-[hsl(var(--after-hours-plum)/0.16)] pb-2">
                          {blogTopicNav.map((topic) => (
                            <Link key={topic.slug} to={`/blog/topic/${topic.slug}`} onClick={() => setMobileMenuOpen(false)} className="inline-flex min-h-11 items-center pl-3 text-sm text-[hsl(var(--hp-ink))]">
                              {topic.title}
                            </Link>
                          ))}
                        </div>
                        <Link to="/about" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass}>About Jena</Link>
                        <Link to="/services" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass}>Salon services</Link>
                        <Link to="/services/smoothing/mid-length-straight-up-smoothing" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass}>Straight Up Smoothing</Link>
                        <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass}>Contact</Link>
                      </div>

                      <div className="mt-7 grid gap-3">
                        <Button
                          variant="default"
                          size="lg"
                          className="min-h-11 w-full justify-center rounded-none bg-[hsl(var(--after-hours-plum))] text-[hsl(var(--after-hours-cream))] hover:bg-brand-700"
                          onClick={() => {
                            mobileCartHandoffRef.current = true;
                            setMobileMenuOpen(false);
                          }}
                        >
                          <ShoppingCart className="h-5 w-5" />
                          Cart
                        </Button>
                        <Button asChild variant="outline" size="lg" className="min-h-11 w-full rounded-none border-[hsl(var(--after-hours-copper))] bg-transparent text-[hsl(var(--hp-ink))] hover:bg-[hsl(var(--after-hours-plum))] hover:text-white">
                          <a href={BOOK_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackBookingClick("header_mobile", window.location.pathname)}>
                            <Calendar className="h-5 w-5" />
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
