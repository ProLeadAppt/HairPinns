import { Link } from "react-router-dom";
import { SHOP_BY_PRODUCT } from "@/config/commerceNavigation";
import { canonicalCommerceHref } from "@/lib/canonicalCommerceHref";

const FILTERS = [
  { name: "Shampoo & Conditioner", handle: "shampoo-conditioners" },
  { name: "Treatments & Masks", handle: "hair-treatments-masks" },
  { name: "Styling", handle: "hair-styling-products" },
  { name: "Tools & Brushes", handle: "hair-tools-brushes" },
  { name: "Bundles", handle: "haircare-bundles-gift-sets" },
] as const;

type ProductTypeFilterBarProps = {
  currentHandle?: string;
};

const ProductTypeFilterBar = ({ currentHandle }: ProductTypeFilterBarProps) => (
  <nav
    aria-label="Filter by product type"
    className="border-b border-[hsl(var(--hp-lilac))] bg-white"
    data-product-type-filter=""
  >
    <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
      {FILTERS.map((filter) => {
        const destination = SHOP_BY_PRODUCT.find((item) => item.handle === filter.handle);
        const href = canonicalCommerceHref(destination?.href || `/collections/${filter.handle}`);
        const current = currentHandle === filter.handle;
        return (
          <Link
            key={filter.handle}
            to={href}
            aria-current={current ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] ${
              current
                ? "bg-[hsl(var(--hp-purple))] text-white"
                : "border border-[hsl(var(--hp-lilac))] text-[#1f1629] hover:bg-[hsl(var(--hp-lavender))]"
            }`}
          >
            {filter.name}
          </Link>
        );
      })}
    </div>
  </nav>
);

export default ProductTypeFilterBar;
export { FILTERS as PRODUCT_TYPE_FILTERS };
