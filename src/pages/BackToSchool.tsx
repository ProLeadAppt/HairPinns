import { Link } from "react-router-dom";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SEOHead from "@/components/SEOHead";
import BackToSchoolProductCard from "@/components/shop/BackToSchoolProductCard";
import { Button } from "@/components/ui/button";
import { BACK_TO_SCHOOL_GROUPS, BACK_TO_SCHOOL_PATH } from "@/config/backToSchool";
import { ENTITY_REGISTRY } from "@/config/entityRegistry";
import { useBackToSchoolProducts } from "@/hooks/use-back-to-school-products";
import { useBackToSchoolVisible } from "@/hooks/use-back-to-school-visible";
import { generateBreadcrumbSchema, generateWebPageSchema } from "@/lib/schema";
import { getOGImage } from "@/lib/sitemap";
import jenaWorkingAvif800 from "@/assets/images/jena-working-800w.avif";
import jenaWorkingWebp800 from "@/assets/images/jena-working-800w.webp";

const PAGE_URL = `https://hairpinns.com${BACK_TO_SCHOOL_PATH}`;
const PAGE_TITLE = "Back to school hair accessories | Hair Pinns";
const PAGE_DESCRIPTION =
  "Hair accessories, Poppet Locks and Wet Brushes from the Hair Pinns salon in Bangor for school mornings.";

const BackToSchool = () => {
  const visible = useBackToSchoolVisible();
  const { products, loading } = useBackToSchoolProducts(visible);
  const schemas = [
    generateWebPageSchema({
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: PAGE_URL,
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Back to school", url: PAGE_URL },
    ]),
  ];

  return (
    <div className="editorial-route min-h-screen bg-[#fbf8fc] text-[#1f1629]" data-back-to-school-page="">
      <SEOHead
        title={PAGE_TITLE}
        description={PAGE_DESCRIPTION}
        canonical={PAGE_URL}
        ogImage={getOGImage("collection")}
        noIndex={!visible}
        schemaJson={visible ? schemas : undefined}
      />
      <Header />
      <main id="main-content" tabIndex={-1}>
        <div className="border-b border-[hsl(var(--hp-lilac))] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Breadcrumbs
              items={[
                { label: "Home", href: "/" },
                { label: "Shop", href: "/collections" },
                { label: "Back to school" },
              ]}
            />
          </div>
        </div>

        {!visible ? (
          <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
            <h1 className="font-heading text-[clamp(2.1rem,5vw,3.4rem)] font-semibold leading-[1.05] text-[#1f1629]">
              Back to school picks
            </h1>
            <p className="mt-4 text-base leading-[1.55] text-[#1f1629]/80">
              This page goes live on Monday 5 January. Shop the current shelf in the meantime.
            </p>
            <Link
              to="/collections"
              className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white"
            >
              Shop hair care
            </Link>
          </section>
        ) : (
          <>
            <section className="bg-[hsl(var(--hp-lavender))]" aria-labelledby="back-to-school-page-title">
              <div className="mx-auto grid max-w-7xl lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <div className="flex flex-col justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
                  <p className="text-sm font-semibold text-[hsl(var(--hp-purple))]">From the Bangor salon</p>
                  <h1
                    id="back-to-school-page-title"
                    className="mt-3 max-w-[14ch] font-heading text-[clamp(2.2rem,6vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.03em]"
                  >
                    Back to school hair
                  </h1>
                  <p className="mt-5 max-w-xl text-base leading-[1.55] text-[#1f1629]/85">
                    School mornings are easier when the brush and the hair ties are ready. Open a product to check colours and what is left.
                  </p>
                  <p className="mt-4 text-base leading-[1.55] text-[#1f1629]/85">
                    Questions? Call or text Jena on{" "}
                    <a href={ENTITY_REGISTRY.contact.phone.tel} className="font-semibold underline-offset-4 hover:underline">
                      {ENTITY_REGISTRY.contact.phone.display}
                    </a>
                    .
                  </p>
                </div>
                <figure className="min-h-[16rem] overflow-hidden lg:min-h-full">
                  <picture className="block h-full w-full">
                    <source type="image/avif" srcSet={jenaWorkingAvif800} />
                    <img
                      src={jenaWorkingWebp800}
                      alt="Jena styling a client’s hair inside Hair Pinns Bangor"
                      width="800"
                      height="807"
                      className="h-full w-full object-cover object-[center_45%]"
                      loading="eager"
                      decoding="async"
                    />
                  </picture>
                </figure>
              </div>
            </section>

            {BACK_TO_SCHOOL_GROUPS.map((group) => {
              const groupProducts = products.filter((product) => product.group === group.id);
              return (
                <section key={group.id} className="border-b border-[hsl(var(--hp-lilac))] py-12 sm:py-16" aria-labelledby={`${group.id}-title`}>
                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h2 id={`${group.id}-title`} className="font-heading text-[clamp(1.8rem,4vw,2.6rem)] font-semibold text-[#1f1629]">
                          {group.title}
                        </h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-[#1f1629]/75">{group.blurb}</p>
                      </div>
                      <Link
                        to={group.href}
                        className="inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] hover:underline"
                      >
                        See the full {group.title} shelf
                      </Link>
                    </div>
                    {loading ? (
                      <p className="text-sm text-[#1f1629]/70">Checking what is in stock.</p>
                    ) : groupProducts.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                        {groupProducts.map((product) => (
                          <BackToSchoolProductCard key={product.handle} product={product} />
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm leading-6 text-[#1f1629]/75">
                        Nothing from this group is showing as in stock right now. Check the collection page for the latest shelf.
                      </p>
                    )}
                  </div>
                </section>
              );
            })}

            <section className="px-4 py-12 sm:px-6 lg:px-8">
              <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row">
                <Button
                  asChild
                  size="lg"
                  className="min-h-12 rounded-full border-0 !bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold !text-white shadow-none hover:!bg-[hsl(var(--brand-600))]"
                >
                  <Link to="/collections/hair-pinns-accessories">Shop hair accessories</Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="min-h-12 rounded-full border-[hsl(var(--hp-purple))] bg-transparent px-6 text-sm font-semibold text-[#1f1629] shadow-none hover:bg-[hsl(var(--hp-purple))] hover:text-white"
                >
                  <Link to="/collections">Shop all hair care</Link>
                </Button>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default BackToSchool;
