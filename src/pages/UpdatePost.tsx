import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SEOHead from "@/components/SEOHead";
import { formatPublicArticleHtml } from "@/lib/publicArticleLayout";
import "@/styles/publicArticle.css";
import { getOGImage } from "@/lib/sitemap";
import {
  getPublicArticle,
  publicExcerpt,
  sanitisePublicArticleHtml,
  type ShopifyPublicArticle,
} from "@/lib/shopifyContent";
import RelatedPosts from "@/components/blog/RelatedPosts";
import PostLayout from "@/components/blog/PostLayout";
import { shopifyHeroFallbacks, topicForPost } from "@/data/blogTopics";
import { canonicalAuthorName } from "@/lib/authorName";
import { readTimeFromText } from "@/lib/blogFormat";
import {
  generateBlogPostSchema,
  generateJenaPersonSchema,
  generateBreadcrumbSchema,
  generateOrganizationSchema,
} from "@/lib/schema";

const formatDate = (value: string) => new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Australia/Sydney",
}).format(new Date(value));

const UpdatePost = ({ blogHandle = "updates", basePath = "/updates" }: { blogHandle?: string; basePath?: string }) => {
  const params = useParams();
  const handle = params.handle || params.slug;
  const sectionLabel = basePath === "/blog" ? "Journal" : "Updates";
  const [article, setArticle] = useState<ShopifyPublicArticle | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "failed">("loading");

  useEffect(() => {
    let active = true;
    if (!handle) {
      setStatus("missing");
      return () => { active = false; };
    }
    getPublicArticle(blogHandle, handle)
      .then((result) => {
        if (!active) return;
        setArticle(result);
        setStatus(result ? "ready" : "missing");
      })
      .catch((error) => {
        console.error("Failed to load public update:", error);
        if (active) setStatus("failed");
      });
    return () => { active = false; };
  }, [handle, blogHandle]);

  const cleanHtml = useMemo(
    () => formatPublicArticleHtml(sanitisePublicArticleHtml(article?.contentHtml || "")),
    [article?.contentHtml],
  );

  if (status === "missing") return <Navigate to="/404" replace />;

  if (status === "loading" || !article) {
    const failed = status === "failed";
    return (
      <div className="editorial-route min-h-screen bg-[hsl(var(--hp-white))] text-[hsl(var(--hp-ink))]">
        <SEOHead
          title={failed ? "Update temporarily unavailable | Hair Pinns" : "Loading update | Hair Pinns"}
          description="Hair Pinns updates from Jena in Bangor, NSW."
          canonical={"https://hairpinns.com" + basePath + "/" + (handle || "")}
          noIndex
          prerenderReady={failed}
        />
        <Header />
        <main id="main-content" tabIndex={-1} className="mx-auto min-h-[55vh] max-w-[78rem] px-4 py-16 sm:px-6 lg:px-8">
          {failed ? (
            <>
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[hsl(var(--hp-purple))]">Hair Pinns / Read online</p>
              <h1 className="mt-4 max-w-xl font-heading text-5xl leading-tight">This update is temporarily unavailable.</h1>
              <p className="mt-5 max-w-2xl leading-7 text-[hsl(var(--hp-ink)/0.72)]">Please try again shortly, or return to all Hair Pinns updates.</p>
              <Link to="/updates" className="mt-8 inline-flex min-h-12 items-center bg-[hsl(var(--hp-purple))] px-5 py-3 font-semibold text-white">View all updates</Link>
            </>
          ) : (
            <p role="status" className="text-sm text-[hsl(var(--hp-ink)/0.66)]">Loading Jena’s update…</p>
          )}
        </main>
        <Footer />
      </div>
    );
  }

  const canonical = "https://hairpinns.com" + basePath + "/" + article.handle;
  const description = article.seo?.description || publicExcerpt(article.excerpt, cleanHtml, 155);
  const author = canonicalAuthorName(article.author?.name);
  const plain = cleanHtml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const wordCount = plain.split(/\s+/).filter(Boolean).length;
  const topic = basePath === "/blog" ? topicForPost(article.handle) : undefined;
  const fallbackHero = shopifyHeroFallbacks[article.handle];
  const heroSrc = article.image?.url || fallbackHero?.src || topic?.image;
  const heroAlt = article.image?.altText || fallbackHero?.alt || topic?.imageAlt || article.title;
  const schemas = [
    generateOrganizationSchema(),
    generateBlogPostSchema({
      title: article.title,
      description,
      author,
      datePublished: article.publishedAt,
      image: heroSrc || getOGImage("blog"),
      articleSection: topic?.title,
      url: canonical,
      wordCount,
    }),
    ...(basePath === "/blog" && author === "Jena Pinn" ? [generateJenaPersonSchema()] : []),
    generateBreadcrumbSchema([
      { name: "Home", url: "https://hairpinns.com/" },
      { name: basePath === "/blog" ? "Advice" : sectionLabel, url: "https://hairpinns.com" + basePath },
      ...(topic ? [{ name: topic.title, url: `https://hairpinns.com/blog/topic/${topic.slug}` }] : []),
      { name: article.title, url: canonical },
    ]),
  ];

  if (basePath === "/blog") {
    return (
      <PostLayout
        className="editorial-route"
        seo={(
          <SEOHead
            title={article.seo?.title || article.title}
            description={description}
            canonical={canonical}
            ogImage={heroSrc || getOGImage("blog")}
            ogType="article"
            schemaJson={schemas}
          />
        )}
        title={article.title}
        excerpt={article.excerpt?.trim() ? publicExcerpt(article.excerpt, "", 220) : undefined}
        author={author === "Jena Pinn" ? "Jena Pinn, hairdresser at Hair Pinns, Bangor" : author}
        dateLabel={formatDate(article.publishedAt)}
        readTime={readTimeFromText(plain)}
        topic={topic}
        heroSrc={heroSrc}
        heroAlt={heroAlt}
        heroCaption={article.image?.url ? undefined : "Photo from the Hair Pinns shelf."}
        contents={[]}
        shortcuts={[{ href: "#article-content", label: "Read the guide" }]}
        shareUrl={canonical}
        after={<RelatedPosts currentSlug={article.handle} />}
      >
        <div className="journal-body" data-public-article-body="" dangerouslySetInnerHTML={{ __html: cleanHtml }} />
        <aside className="journal-next-step">
          <p className="font-heading text-2xl">A useful next step</p>
          <p className="mt-3 text-base leading-7">Browse the salon shelf, or book a time with Jena in Bangor.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/collections" className="inline-flex min-h-11 items-center bg-[hsl(var(--hp-purple))] px-4 text-sm font-semibold text-white">Shop products</Link>
            <Link to="/booking" className="inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline">Book the salon</Link>
          </div>
        </aside>
      </PostLayout>
    );
  }

  return (
    <div className="editorial-route min-h-screen bg-[hsl(var(--hp-white))] text-[hsl(var(--hp-ink))]">
      <SEOHead
        title={article.seo?.title || article.title}
        description={description}
        canonical={canonical}
        ogImage={heroSrc || getOGImage("blog")}
        ogType="article"
        schemaJson={schemas}
      />
      <Header />
      <div className="border-b border-[hsl(var(--hp-ink)/0.14)] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[78rem]">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: basePath === "/blog" ? "Advice" : sectionLabel, href: basePath }, ...(topic ? [{ label: topic.title, href: `/blog/topic/${topic.slug}` }] : []), { label: article.title }]} variant="dark" />
        </div>
      </div>
      <main id="main-content" tabIndex={-1} data-public-update="">
        <article>
          <header className="bg-[hsl(var(--hp-lavender))]">
            <div className="journal-header mx-auto grid max-w-[78rem] gap-10 px-6 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end lg:px-12 lg:py-20">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-[hsl(var(--hp-purple))]">Hair Pinns / {sectionLabel}</p>
                <h1 className="mt-5 max-w-[20ch] font-heading text-[clamp(2.65rem,5.5vw,5.5rem)] font-semibold leading-[1.04] tracking-[-0.035em]">{article.title}</h1>
                {article.excerpt?.trim() && <p className="journal-deck">{publicExcerpt(article.excerpt, '', 320)}</p>}
              </div>
              <dl className="grid grid-cols-2 border-y border-[hsl(var(--hp-ink)/0.2)] py-5 text-sm">
                <div><dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--hp-ink)/0.56)]">From</dt><dd className="mt-2">{author}</dd></div>
                <div className="border-l border-[hsl(var(--hp-ink)/0.16)] pl-4"><dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--hp-ink)/0.56)]">Published</dt><dd className="mt-2">{formatDate(article.publishedAt)}</dd><dd className="mt-2 tabular-nums">{readTimeFromText(plain)}</dd></div>
              </dl>
            </div>
          </header>

          {article.image?.url ? (
            <figure className="journal-hero mx-auto max-w-[78rem] bg-[hsl(var(--hp-lavender))]">
              <img
                src={article.image.url}
                alt={article.image.altText || article.title}
                width={article.image.width || 1600}
                height={article.image.height || 900}
                className="w-full object-contain"
                loading="eager"
                fetchPriority="high"
              />
            </figure>
          ) : null}

          <div className="journal-reading-layout">
            <div
              className="journal-body"
              data-public-article-body=""
              dangerouslySetInnerHTML={{ __html: cleanHtml }}
            />
            <aside className="journal-next-step">
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--hp-purple))]">Useful next step</p>
              <p className="mt-4 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">Browse Jena’s salon-tested products or book a personalised consultation in Bangor.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Link to="/collections" className="flex min-h-12 items-center justify-between bg-[hsl(var(--hp-purple))] px-4 py-3 text-sm font-semibold text-white">Shop products <span aria-hidden="true">→</span></Link>
                <Link to="/booking" className="flex min-h-12 items-center justify-between border border-[hsl(var(--hp-purple)/0.4)] px-4 py-3 text-sm font-semibold text-[hsl(var(--hp-ink))]">Book salon <span aria-hidden="true">↗</span></Link>
              </div>
            </aside>
          </div>
        </article>
        {basePath === "/blog" ? <RelatedPosts currentSlug={article.handle} /> : null}
        <section className="bg-[hsl(var(--hp-lavender))]">
          <div className="mx-auto flex max-w-[78rem] flex-col gap-5 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p className="max-w-2xl text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">More hair care advice and thoughtful picks from Jena.</p>
            <Link to={basePath} className="inline-flex min-h-11 items-center font-semibold text-[hsl(var(--hp-purple))]">Back to the {sectionLabel.toLowerCase()} <span className="ml-2" aria-hidden="true">→</span></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default UpdatePost;
