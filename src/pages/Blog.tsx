import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import SEOHead from "@/components/SEOHead";
import BlogCard from "@/components/blog/BlogCard";
import JournalFeature from "@/components/blog/JournalFeature";
import { blogTopics, pinnedGuideSlugs } from "@/data/blogTopics";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import { BUSINESS_NAP } from "@/config/businessConfig";
import { filterBlogSummaries } from "@/lib/blogSearch";
import { useJournalPosts } from "@/hooks/useJournalPosts";
import { generateBlogItemListSchema, generateBreadcrumbSchema, generateWebPageSchema } from "@/lib/schema";

const SUGGESTIONS = [
  { label: "Frizz", href: "/blog/?q=frizz" },
];

const Blog = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("q") || "";
  const [searchQuery, setSearchQuery] = useState(queryFromUrl);
  const [visibleCount, setVisibleCount] = useState(6);
  const { posts, loading } = useJournalPosts();

  useEffect(() => {
    setSearchQuery(queryFromUrl);
  }, [queryFromUrl]);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = searchQuery.trim();
      const current = queryFromUrl.trim();
      if (next === current) return;
      const params = new URLSearchParams(searchParams);
      if (next) params.set("q", next);
      else params.delete("q");
      setSearchParams(params, { replace: true });
    }, 150);
    return () => window.clearTimeout(handle);
  }, [searchQuery, queryFromUrl, searchParams, setSearchParams]);

  const visiblePosts = posts;
  const filteredPosts = useMemo(() => filterBlogSummaries(visiblePosts, searchQuery), [visiblePosts, searchQuery]);
  const pinned = pinnedGuideSlugs
    .map((slug) => posts.find((post) => post.slug === slug))
    .filter((post): post is NonNullable<typeof post> => Boolean(post));
  const feature = posts.find((post) => post.slug === "whats-a-straight-up-smoothing-treatment");
  const companions = pinned.filter((post) => post.slug !== "whats-a-straight-up-smoothing-treatment");
  const searching = searchQuery.trim().length > 0;
  const latest = searching ? filteredPosts : posts.filter((post) => !pinnedGuideSlugs.includes(post.slug as typeof pinnedGuideSlugs[number]));
  const shown = latest.slice(0, visibleCount);
  const canonical = "https://hairpinns.com/blog";

  const schemas = [
    generateWebPageSchema({
      name: "Hair advice from Jena | Hair Pinns Bangor",
      description: "Straight answers from the Bangor salon chair. Search smoothing, colour, gifts and everyday hair care.",
      url: canonical,
    }),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: "Hair advice", url: canonical },
    ]),
    generateBlogItemListSchema(posts.map((post) => ({
      name: post.title,
      url: `https://hairpinns.com/blog/${post.slug}`,
      datePublished: post.date,
    }))),
  ];

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--after-hours-paper))] text-[hsl(var(--hp-ink))]">
      <SEOHead
        title="Hair advice from Jena | Hair Pinns Bangor"
        description="Straight answers from the Bangor salon chair. Find Straight Up smoothing, colour care, gifts and everyday routines."
        canonical={canonical}
        ogType="website"
        noIndex={searching}
        schemaJson={schemas}
        prerenderReady={!loading}
      />
      <Header />
      <div className="border-b border-[hsl(var(--hp-ink)/0.16)] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[78rem]">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Hair advice" }]} variant="dark" className="[&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center" />
        </div>
      </div>
      <main id="main-content" tabIndex={-1} data-blog-index="">
        <section className="bg-[hsl(var(--hp-lavender))] px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pb-14 lg:pt-12" aria-labelledby="journal-title">
          <div className="mx-auto max-w-[78rem]">
            <p className="text-[0.8125rem] font-medium tracking-[0.08em] text-[hsl(var(--hp-purple))] uppercase">The Bangor journal</p>
            <h1 id="journal-title" className="mt-2 max-w-[14ch] font-heading text-[clamp(2.25rem,7vw,4.75rem)] font-semibold leading-[0.98] tracking-[-0.03em] text-balance">
              Hair advice from Jena
            </h1>
            <p className="mt-4 max-w-[36ch] text-lg leading-7">Straight answers from the Bangor salon chair.</p>
            <nav aria-label="Filter journal stories" className="mt-6 max-w-3xl">
              <form role="search" onSubmit={onSearch} className="flex gap-2">
                <label htmlFor="journal-search" className="sr-only">Search journal stories</label>
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--hp-ink)/0.5)]" aria-hidden="true" />
                  <input
                    id="journal-search"
                    type="search"
                    value={searchQuery}
                    onChange={(event) => {
                      setSearchQuery(event.target.value);
                      setVisibleCount(12);
                    }}
                    placeholder="Search advice"
                    className="h-12 w-full border border-[hsl(var(--hp-ink)/0.2)] bg-white pl-11 pr-4 text-base text-[hsl(var(--hp-ink))] outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))] lg:h-14"
                  />
                </div>
                <button type="submit" className="h-12 shrink-0 bg-[hsl(var(--hp-purple))] px-5 text-sm font-semibold text-white lg:h-14">
                  Search
                </button>
              </form>
              <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
                {blogTopics.map((topic) => (
                  <Link key={topic.slug} to={`/blog/topic/${topic.slug}`} className="inline-flex min-h-11 shrink-0 snap-start items-center border border-[hsl(var(--hp-ink)/0.2)] bg-white px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--hp-purple))]">
                    {topic.title}
                  </Link>
                ))}
                {SUGGESTIONS.map((item) => (
                  <Link key={item.label} to={item.href} className="inline-flex min-h-11 shrink-0 snap-start items-center border border-[hsl(var(--hp-ink)/0.2)] bg-white px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--hp-purple))]">
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </section>

        {!searching && feature ? (
          <section className="mx-auto max-w-[78rem] px-4 py-10 sm:px-6 lg:px-8 lg:py-16" aria-labelledby="feature-title">
            <h2 id="feature-title" className="sr-only">Featured story</h2>
            <JournalFeature post={feature} />
            {companions.length > 0 ? (
              <div className="mt-12 grid gap-8 border-t border-[hsl(var(--hp-ink)/0.12)] pt-10 md:grid-cols-2">
                {companions.map((post) => <BlogCard key={post.slug} post={post} />)}
              </div>
            ) : null}
          </section>
        ) : null}


        <section className="mx-auto max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="latest-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="latest-title" className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-medium">{searching ? "Search results" : "Latest"}</h2>
            <p className="text-sm tabular-nums" aria-live="polite">{filteredPosts.length} {filteredPosts.length === 1 ? "guide" : "guides"}</p>
          </div>
          {shown.length === 0 ? (
            <div className="mt-8 border-t border-[hsl(var(--hp-ink)/0.14)] py-8">
              <h3 className="font-heading text-3xl text-balance">Nothing found for "{searchQuery.trim()}".</h3>
              <p className="mt-3 max-w-[46ch] text-base leading-7">Try smoothing, or message Jena and she will point you to the right note.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to="/blog/topic/smoothing" className="inline-flex min-h-11 items-center text-[hsl(var(--hp-purple))] underline">Smoothing</Link>
                <Link to="/blog/topic/colour" className="inline-flex min-h-11 items-center text-[hsl(var(--hp-purple))] underline">Colour</Link>
                <Link to="/blog/topic/gifts-products" className="inline-flex min-h-11 items-center text-[hsl(var(--hp-purple))] underline">Gifts</Link>
                <a href={BUSINESS_NAP.phone.sms} className="inline-flex min-h-11 items-center text-[hsl(var(--hp-purple))] underline">Message Jena</a>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setVisibleCount(12);
                }}
                className="mt-4 min-h-11 border-b border-[hsl(var(--hp-purple))] text-sm font-semibold"
              >
                Clear search and filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {shown.map((post, index) => (
                <div key={post.slug} className={!searching && index === 0 ? "md:col-span-2 lg:col-span-3" : undefined}>
                  <BlogCard post={post} priority={index === 0} layout={!searching && index === 0 ? "wide" : "regular"} />
                </div>
              ))}
            </div>
          )}
          {visibleCount < latest.length ? (
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + 12)}
              className="mt-8 inline-flex min-h-11 items-center border border-[hsl(var(--hp-ink)/0.3)] px-5 text-sm font-semibold"
            >
              Show more
            </button>
          ) : null}
        </section>

        <nav aria-label="Browse all journal guides" className="mx-auto max-w-[78rem] px-4 py-10 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl font-medium">Browse all journal guides</h2>
          <ul className="mt-4 columns-1 gap-x-8 text-sm sm:columns-2 lg:columns-3">
            {visiblePosts.map((post) => (
              <li key={post.slug} className="break-inside-avoid">
                <Link to={`/blog/${post.slug}`} className="inline-flex min-h-11 items-center text-[hsl(var(--hp-ink))] underline-offset-4 hover:underline">{post.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <section className="bg-[hsl(var(--hp-lavender))]">
          <div className="mx-auto flex max-w-[78rem] flex-col gap-4 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <div>
              <h2 className="font-heading text-3xl font-medium">Can't find it? Message Jena.</h2>
              <p className="mt-2 text-base leading-7">She would rather answer the question than leave you hunting.</p>
            </div>
            <div className="flex flex-wrap gap-4">
              <a href={BUSINESS_NAP.phone.tel} className="inline-flex min-h-11 items-center text-sm font-semibold underline">{BUSINESS_NAP.phone.display}</a>
              <a
                href={BOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackBookingClick("blog_index_close", window.location.pathname)}
                className="inline-flex min-h-11 items-center bg-[hsl(var(--hp-purple))] px-5 text-sm font-semibold text-white"
              >
                Book with Jena
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Blog;
