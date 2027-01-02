import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BACK_TO_SCHOOL_GROUPS, BACK_TO_SCHOOL_PATH } from "@/config/backToSchool";
import { useBackToSchoolProducts } from "@/hooks/use-back-to-school-products";
import { useBackToSchoolVisible } from "@/hooks/use-back-to-school-visible";
import BackToSchoolProductCard from "@/components/shop/BackToSchoolProductCard";

const BackToSchoolPreview = () => {
  const visible = useBackToSchoolVisible();
  const { products, loading } = useBackToSchoolProducts(visible);

  if (!visible) return null;

  const homepageProducts = BACK_TO_SCHOOL_GROUPS.flatMap((group) =>
    products.filter((product) => product.group === group.id).slice(0, 2),
  );

  return (
    <section
      id="back-to-school"
      data-back-to-school=""
      aria-labelledby="back-to-school-title"
      className="bg-[#fbf8fc] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-end">
          <div>
            <p className="mb-3 text-sm font-semibold text-[hsl(var(--hp-purple))]">Back to school</p>
            <h2
              id="back-to-school-title"
              className="font-heading text-[clamp(2.1rem,5vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-[#1f1629]"
            >
              Hair bits for school mornings
            </h2>
          </div>
          <p className="max-w-md text-base leading-[1.55] text-[#1f1629]/85">
            Bows, Poppet Locks and Wet Brushes from the Bangor shelf. Open a product page to check colours and stock.
          </p>
        </header>

        {loading ? (
          <p className="text-sm text-[#1f1629]/70">Checking what is in stock.</p>
        ) : homepageProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {homepageProducts.map((product) => (
              <BackToSchoolProductCard key={product.handle} product={product} />
            ))}
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-3">
            {BACK_TO_SCHOOL_GROUPS.map((group) => (
              <li key={group.id} className="rounded-[1.25rem] bg-white p-5">
                <h3 className="font-heading text-lg font-semibold text-[#1f1629]">{group.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#1f1629]/75">{group.blurb}</p>
                <Link
                  to={group.href}
                  className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] hover:underline"
                >
                  Shop {group.title}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8">
          <Button
            asChild
            size="lg"
            className="min-h-12 rounded-full border-0 !bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold !text-white shadow-none hover:!bg-[hsl(var(--brand-600))]"
          >
            <Link to={BACK_TO_SCHOOL_PATH}>See the back to school picks</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BackToSchoolPreview;
