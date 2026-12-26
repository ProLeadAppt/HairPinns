import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Section from "@/components/design-system/Section";
import SectionHeader from "@/components/design-system/SectionHeader";
import { SHOP_BY_HAIR_NEED } from "@/config/commerceNavigation";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import useViewportImageGate from "@/hooks/useViewportImageGate";
import { useCollectionArtwork } from "@/hooks/useCollectionArtwork";

const ShopByConcern = () => {
  const { targetRef: listRef, imagesEnabled } = useViewportImageGate<HTMLUListElement>();
  const { artwork } = useCollectionArtwork(SHOP_BY_HAIR_NEED.map(item => item.handle));

  return (
  <Section
    number={{ index: "01", label: "find your shelf" }}
    padding="editorial"
    variant="muted"
    className="overflow-hidden"
  >
    <SectionHeader
      tagline="Not sure where to start?"
      title="Start with what your hair needs."
      subtitle="Shop Jena's salon-selected shelf by hair need, then narrow it down from there."
      display
    />

    <ul ref={listRef} className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {SHOP_BY_HAIR_NEED.map(item => ({ ...item, image: artwork[item.handle]?.url || item.image })).map((concern) => (
        <li key={concern.handle} className="min-w-0">
          <Link
            to={concern.href}
            aria-label={`Shop ${concern.name.toLowerCase()}`}
            className="group block h-full overflow-hidden border-t border-[hsl(var(--hp-purple)/0.24)] bg-[hsl(var(--hp-white))] pt-3 text-[hsl(var(--hp-ink))] transition-colors duration-200 hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-4"
          >
            <div className="aspect-[4/3] overflow-hidden bg-muted">
              <picture className="block h-full w-full">
                <source
                  type="image/webp"
                  srcSet={imagesEnabled ? `${shopifyImageWebp(concern.image, 480)} 480w, ${shopifyImageWebp(concern.image, 720)} 720w` : undefined}
                  sizes="(max-width: 1023px) 50vw, 20vw"
                />
                <img
                  src={imagesEnabled ? shopifyImage(concern.image, 720) : undefined}
                  alt={`${concern.name} hair care at Hair Pinns`}
                  width="720"
                  height="540"
                  loading="lazy"
                  decoding="async"
                  fetchpriority="low"
                  data-image-pending={imagesEnabled ? undefined : "true"}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </picture>
            </div>
            <div className="p-3 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-heading text-base text-[hsl(var(--hp-ink))] sm:text-xl">{concern.name}</h3>
                <ArrowRight className="h-4 w-4 shrink-0 text-[hsl(var(--hp-purple))] transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">{concern.description}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>

    <div className="mt-8 text-center">
      <Link
        to="/collections"
        className="inline-flex min-h-11 items-center gap-2 border-b border-[hsl(var(--hp-purple))] font-semibold text-[hsl(var(--hp-ink))] hover:text-[hsl(var(--hp-purple))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] focus-visible:ring-offset-4"
      >
        Choose another way to shop
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  </Section>
  );
};

export default ShopByConcern;
