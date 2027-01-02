import { ChevronDown, ChevronRight, Search, ShoppingCart, X } from "lucide-react";
import { FormEvent, useState, type RefObject } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { BOOK_URL, trackBookingClick, trackPromoClick } from "@/config/bookingConfig";
import { ENTITY_REGISTRY } from "@/config/entityRegistry";
import { getPublishableProofById } from "@/config/proofRegistry";
import { getActiveBoxingDayPromotion } from "@/config/promotions";
import { usePromotionNow } from "@/hooks/use-promotion-now";
import hairPinnsLogoCompact from "@/assets/images/hair-pinns-logo-compact.webp";

interface MobileMenuSheetProps {
  firstLinkRef: RefObject<HTMLElement>;
  itemCount: number;
  open: boolean;
  onCartClick: () => void;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus: () => void;
}

const SHOP_LINKS = [
  { label: "Shop All", to: "/collections" },
  { label: "Hair Goals", to: "/collections#shop-by-hair-goal" },
  { label: "Shop by Brand", to: "/collections#shop-by-brand" },
  { label: "Kids & Accessories", to: "/collections#shop-kids-accessories" },
] as const;

const PRIMARY_LINKS = [
  { label: "Salon Services", to: "/services" },
  { label: "Advice", to: "/blog" },
  { label: "News & Offers", to: "/emails/" },
  { label: "About Jena", to: "/about" },
] as const;

const rowClass =
  "flex w-full min-h-[52px] items-center justify-between border-b border-[#1f1629]/10 py-3.5 text-left text-[#1f1629] transition-colors duration-fast hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-2";

const formatCount = (count: number) => count.toLocaleString("en-AU");

const MobileMenuSheet = ({
  firstLinkRef,
  itemCount,
  open,
  onCartClick,
  onOpenChange,
  onCloseAutoFocus,
}: MobileMenuSheetProps) => {
  const navigate = useNavigate();
  const promotionNow = usePromotionNow();
  const boxingDay = getActiveBoxingDayPromotion(promotionNow);
  const [shopOpen, setShopOpen] = useState(false);
  const [searchDraft, setSearchDraft] = useState("");

  const fresha = getPublishableProofById("fresha-venue-rating");
  const google = getPublishableProofById("google-venue-rating");
  const freshaRating = typeof fresha?.value?.rating === "number" ? fresha.value.rating.toFixed(1) : null;
  const freshaCount = typeof fresha?.value?.reviewCount === "number" ? formatCount(fresha.value.reviewCount) : null;
  const googleRating = typeof google?.value?.rating === "number" ? google.value.rating.toFixed(1) : null;
  const googleCount = typeof google?.value?.reviewCount === "number" ? formatCount(google.value.reviewCount) : null;
  const streetLabel = ENTITY_REGISTRY.contact.address.street.replace(/ Road$/, " Rd");
  const locality = ENTITY_REGISTRY.contact.address.locality;
  const phoneDisplay = ENTITY_REGISTRY.contact.phone.display;
  const phoneTel = ENTITY_REGISTRY.contact.phone.tel;

  const closeMenu = () => onOpenChange(false);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchDraft.trim();
    closeMenu();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : "/search");
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setShopOpen(false);
        onOpenChange(nextOpen);
      }}
    >
      <SheetContent
        side="right"
        overlayClassName="bg-[#1f1629]/55"
        className="flex h-dvh w-[88vw] max-w-[380px] flex-col justify-between gap-0 overflow-hidden border-l border-[#1f1629]/10 bg-white p-0 text-[#1f1629] shadow-2xl sm:w-[380px] [&>button]:hidden"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          firstLinkRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onCloseAutoFocus();
        }}
      >
        <SheetTitle className="sr-only">Mobile menu</SheetTitle>

        <div className="flex min-h-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-[#1f1629]/10 px-5 py-2">
            <Link
              to="/"
              onClick={closeMenu}
              className="inline-flex min-h-11 items-center"
              aria-label="Hair Pinns home"
            >
              <img
                src={hairPinnsLogoCompact}
                alt="Hair Pinns"
                className="h-9 w-auto"
                width="120"
                height="78"
              />
            </Link>
            <SheetClose asChild>
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center text-[#1f1629] transition-colors hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]"
                aria-label="Close"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </SheetClose>
          </header>

          <form onSubmit={handleSearchSubmit} className="border-b border-[#1f1629]/10 px-5 py-3">
            <label className="sr-only" htmlFor="mobile-drawer-search">
              Search hair care, brands, advice
            </label>
            <div className="flex min-h-11 items-center gap-2 border border-[#1f1629]/10 bg-[hsl(var(--hp-lavender))] px-3">
              <Search className="h-4 w-4 shrink-0 text-[#1f1629]/55" aria-hidden="true" />
              <input
                id="mobile-drawer-search"
                ref={firstLinkRef as RefObject<HTMLInputElement>}
                type="search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Search hair care, brands, advice..."
                className="h-11 w-full bg-transparent text-sm text-[#1f1629] outline-none placeholder:text-[#1f1629]/50"
              />
            </div>
          </form>

          <div className="min-h-0 flex-1 overflow-y-auto px-5">
            <nav className="flex flex-col" aria-label="Mobile navigation">
              <div className="flex w-full flex-col">
                <button
                  type="button"
                  className={rowClass}
                  aria-expanded={shopOpen}
                  aria-controls="mobile-shop-links"
                  onClick={() => setShopOpen((current) => !current)}
                >
                  <span className="font-heading text-[1.35rem] font-semibold leading-none">Shop</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#1f1629]/45 transition-transform ${shopOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                {shopOpen ? (
                  <div id="mobile-shop-links" className="flex flex-col bg-[hsl(var(--hp-lavender))]/70 px-3">
                    {SHOP_LINKS.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={closeMenu}
                        className="flex min-h-11 w-full items-center justify-between border-b border-[#1f1629]/10 py-2 text-sm font-medium text-[#1f1629] last:border-b-0 hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]"
                      >
                        {item.label}
                        <ChevronRight className="h-4 w-4 text-[#1f1629]/35" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              <Link to="/straight-up-smoothing" onClick={closeMenu} className={rowClass}>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="font-heading text-[1.35rem] font-semibold leading-none">Straight Up Smoothing</span>
                  <span className="text-[0.78rem] font-medium tracking-[0.01em] text-[#1f1629]/58">
                    QIQI smoothing, from A$289
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#1f1629]/40" aria-hidden="true" />
              </Link>

              {PRIMARY_LINKS.map((item) => (
                <Link key={item.to} to={item.to} onClick={closeMenu} className={rowClass}>
                  <span className="font-heading text-[1.35rem] font-semibold leading-none">{item.label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#1f1629]/40" aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {boxingDay ? (
          <div className="px-5 pb-2" data-boxing-day-sale="">
            <Link
              to="/collections"
              onClick={() => {
                trackPromoClick("mobile_drawer_boxing_day", typeof window !== "undefined" ? window.location.pathname : "/");
                closeMenu();
              }}
              className="flex min-h-11 w-full items-center justify-center whitespace-nowrap bg-[hsl(var(--hp-lavender))] px-3 py-2 text-center text-[0.68rem] font-semibold leading-4 tracking-[0.01em] text-[#1f1629] transition-colors hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] sm:text-[0.74rem]"
            >
              Boxing Day: Buy 3, Get 1 Free · Automatic at checkout
            </Link>
          </div>
        ) : null}

        <footer className="mt-auto border-t border-[#1f1629]/10 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <a
            href={BOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackBookingClick("header_mobile", window.location.pathname)}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-4 text-sm font-semibold text-white transition-colors hover:bg-[hsl(var(--brand-600))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-2"
          >
            Book Bangor salon
          </a>
          <button
            type="button"
            onClick={onCartClick}
            aria-label={itemCount > 0 ? `View cart, ${itemCount} item${itemCount === 1 ? "" : "s"}` : "View cart"}
            className="relative mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[hsl(var(--hp-purple))] bg-white px-4 text-sm font-semibold text-[#1f1629] transition-colors hover:bg-[hsl(var(--hp-lavender))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-2"
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            Cart
            {itemCount > 0 ? (
              <span
                aria-hidden="true"
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-1.5 text-[10px] font-bold text-white"
              >
                {itemCount}
              </span>
            ) : null}
          </button>
          <p className="mt-4 text-center text-[0.72rem] leading-5 text-[#1f1629]/68">
            <a href={phoneTel} className="hover:text-[hsl(var(--hp-purple))]">
              {streetLabel}, {locality} · {phoneDisplay}
            </a>
            {freshaRating && freshaCount ? (
              <>
                <br />
                Fresha {freshaRating} ({freshaCount})
                {googleRating && googleCount ? ` · Google ${googleRating} (${googleCount})` : null}
              </>
            ) : googleRating && googleCount ? (
              <>
                <br />
                Google {googleRating} ({googleCount})
              </>
            ) : null}
          </p>
        </footer>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenuSheet;
