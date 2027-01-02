import { Link } from "react-router-dom";
import { displayTitleWithoutLongDashes } from "@/lib/displayTitle";
import { formatPrice } from "@/lib/utils";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import type { BackToSchoolProduct } from "@/hooks/use-back-to-school-products";

const BackToSchoolProductCard = ({ product }: { product: BackToSchoolProduct }) => {
  const priceText = `${product.pricePrefix || ""}${formatPrice(product.price, product.currency || "AUD")}`;
  const displayTitle = displayTitleWithoutLongDashes(product.title);

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-[1.25rem] bg-[hsl(var(--hp-lavender))]">
      <Link
        to={`/products/${product.handle}`}
        className="relative block aspect-square overflow-hidden bg-white focus:outline-none focus:ring-2 focus:ring-[hsl(var(--hp-purple))]"
      >
        <picture className="block h-full w-full">
          <source
            type="image/webp"
            srcSet={`${shopifyImageWebp(product.image, 480)} 480w, ${shopifyImageWebp(product.image, 800)} 800w`}
            sizes="(max-width: 639px) 46vw, (max-width: 1023px) 30vw, 22vw"
          />
          <img
            src={shopifyImage(product.image, 800)}
            alt={displayTitle}
            width="600"
            height="600"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-3 sm:p-5"
          />
        </picture>
      </Link>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="font-heading text-sm font-semibold leading-tight text-[#1f1629] sm:text-lg">
          <Link to={`/products/${product.handle}`} className="text-[#1f1629] hover:text-[hsl(var(--hp-purple))]">
            {displayTitle}
          </Link>
        </h3>
        {priceText ? (
          <p className="mt-2 text-sm font-semibold tabular-nums text-[#1f1629]">{priceText}</p>
        ) : null}
        <div className="mt-auto pt-4">
          <Link
            to={`/products/${product.handle}`}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[hsl(var(--hp-purple))] px-3 text-xs font-semibold text-white sm:text-sm"
          >
            View product
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BackToSchoolProductCard;
