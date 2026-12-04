import EventEditorial from "@/components/blog/EventEditorial";
import { useParams, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import SEOHead from "@/components/SEOHead";
import useScrollReveal from "@/hooks/useScrollReveal";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import ProductModule from "@/components/blog/ProductModule";
import LeadMagnetBox from "@/components/blog/LeadMagnetBox";
import FaqFeedbackWidget from "@/components/FaqFeedbackWidget";
import BlogCTA from "@/components/blog/BlogCTA";
import ProgressBar from "@/components/blog/ProgressBar";
import RelatedPosts from "@/components/blog/RelatedPosts";
import AuthorBio from "@/components/blog/AuthorBio";
import SocialShareBar from "@/components/blog/SocialShareBar";
import GiftGuideBody from "@/components/blog/GiftGuideBody";
import QuickAnswer from "@/components/blog/QuickAnswer";
import DraftReviewNotice from "@/components/blog/DraftReviewNotice";
import KeyTakeaways from "@/components/blog/KeyTakeaways";
import { getOGImage } from "@/lib/sitemap";
import RelatedContent from "@/components/RelatedContent";
import { topicsForBlogPost } from "@/data/topicMap";
import { renderInlineLinks } from "@/lib/renderInlineLinks";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import { buildMetaDescription } from "@/lib/metadata";
import { articleDates } from "@/lib/articleDates";
import { articleWordCount } from "@/lib/articleContent";
import UpdatePost from "@/pages/UpdatePost";
import {
  generateOrganizationSchema,
  generateBlogPostSchema,
  generateBreadcrumbSchema,
  generateFAQPageSchema,
  generateJenaPersonSchema,
} from "@/lib/schema";

export const BlogPostTemplate = ({ post }: { post: any }) => {
  // Wire the IntersectionObserver that flips `.reveal` → `.reveal.visible`.
  // Without this, every `<div className="reveal">` in this template renders
  // at opacity:0 and never appears, silently hiding every blog body section.
  const revealRef = useScrollReveal();

  // Archived posts are 301'd to the live destination (collections page or homepage).
  // Doing it client-side via <Navigate> keeps the URL change observable and avoids
  // letting search engines index dead/seasonal content like the Christmas gift pack post.
  if (post.archived && post.redirectTo) {
    return <Navigate to={post.redirectTo} replace />;
  }

  const isGiftGuide = post.layout === "gift-guide";
  const wordCount = articleWordCount(isGiftGuide ? {
    ...post.content,
    sections: [
      ...post.content.sections,
      ...post.content.choices.map((choice: { heading: string; content: string }) => ({ content: `${choice.heading} ${choice.content}` })),
      { content: post.content.closing },
    ],
  } : post.content);
  const dates = articleDates(post);

  const organizationSchema = generateOrganizationSchema();
  const blogPostSchema = generateBlogPostSchema({
    title: post.title,
    description: post.excerpt,
    author: post.author,
    datePublished: dates.datePublished,
    dateModified: dates.dateModified,
    image: post.image,
    url: `https://hairpinns.com/blog/${post.slug}`,
    wordCount: wordCount,
  });


  const visibleFaqs = post.content.faqSection ?? [];

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: 'https://hairpinns.com' },
    { name: 'Blog', url: 'https://hairpinns.com/blog' },
    { name: post.title, url: `https://hairpinns.com/blog/${post.slug}` },
  ]);

  // Only emit FAQPage schema when the post has its OWN per-post FAQs. Emitting
  // the same generic FAQPage on every post would be flagged as duplicate content.
  const faqSchema = post.content.faqSection
    ? generateFAQPageSchema(post.content.faqSection)
    : null;
  const currentUrl = `https://hairpinns.com/blog/${post.slug}`;
  const metaDescription = post.metaDescription?.trim() || buildMetaDescription(post.excerpt, {
    suffix: "Practical hair advice from Jena at Hair Pinns.",
  });

  const personSchema =
    post.author === "Jena Pinn" ? generateJenaPersonSchema() : null;

  const schemas = [
    organizationSchema,
    blogPostSchema,
    breadcrumbSchema,
    ...(faqSchema ? [faqSchema] : []),
    ...(personSchema ? [personSchema] : []),
  ];

  if (post.slug === "plan-hair-appointment-before-event") {
    return <EventEditorial post={post} seo={<SEOHead title={post.seoTitle} description={metaDescription} canonical={currentUrl} ogImage={post.image} ogType="article" hrefLang="en-AU" schemaJson={schemas} />} />;
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--after-hours-paper))]">
      <SEOHead
        title={post.seoTitle || `${post.title} | Hair Pinns Blog`}
        description={metaDescription}
        canonical={currentUrl}
        ogImage={post.image}
        ogType="article"
        hrefLang="en-AU"
        schemaJson={schemas}
      />

      <ProgressBar />
      <Header />

      <main id="main-content" tabIndex={-1} ref={revealRef as any} data-blog-article="">
        {post.draftReview && <DraftReviewNotice approver={post.draftReview.approver} items={post.draftReview.items} />}
        <div className="border-b border-[hsl(var(--hp-ink)/0.16)] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[78rem]">
            <Breadcrumbs
              items={[
                { label: 'Home', href: '/' },
                { label: 'Journal', href: '/blog' },
                { label: post.title }
              ]}
              variant="dark"
            />
          </div>
        </div>

        <section className="bg-[hsl(var(--hp-lavender))] text-[hsl(var(--hp-ink))]" aria-labelledby="article-title">
          <div className="mx-auto grid max-w-[78rem] lg:grid-cols-[0.58fr_0.42fr]">
            <div className="flex flex-col justify-between px-4 py-8 sm:px-6 sm:py-12 lg:px-8 xl:pr-12">
              <div>
                <p className="after-hours-kicker text-[hsl(var(--after-hours-copper))]">Journal / {post.category}</p>
                <h1 id="article-title" className="mt-4 max-w-[24ch] font-heading text-[clamp(2rem,4vw,4rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[hsl(var(--hp-ink))]">
                  {post.title}
                </h1>
                <p className="mt-5 max-w-[42rem] text-base leading-7 text-[hsl(var(--hp-ink)/0.74)]">
                  {post.excerpt}
                </p>
              </div>
              <nav aria-label="Article shortcuts" className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-[hsl(var(--hp-purple))]">
                <a href="#article-content" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Read the guide</a>
                {(post.content.productModule || isGiftGuide) && <a href="#article-products" className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">See the product picks</a>}
              </nav>
              <dl className={`${isGiftGuide ? "[&_dt]:text-xs" : ""} mt-6 grid grid-cols-3 border-y border-[hsl(var(--hp-ink)/0.22)] py-4 text-[hsl(var(--hp-ink))]`}>
                <div><dt className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--hp-ink)/0.72)]">Written by</dt><dd className="mt-2 text-sm">{post.author}</dd></div>
                <div className="border-l border-[hsl(var(--hp-ink)/0.18)] pl-4"><dt className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--hp-ink)/0.72)]">Published</dt><dd className="mt-2 text-sm">{post.date}</dd>{dates.updatedLabel && <dd className="mt-2 text-sm">Updated <time dateTime={post.updatedDate}>{dates.updatedLabel}</time></dd>}</div>
                <div className="border-l border-[hsl(var(--hp-ink)/0.18)] pl-4"><dt className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-[hsl(var(--hp-ink)/0.72)]">Reading</dt><dd className="mt-2 text-sm">{post.readTime}</dd></div>
              </dl>
            </div>

            <picture className="block h-60 overflow-hidden border-t border-[hsl(var(--hp-ink)/0.18)] bg-[hsl(var(--hp-lilac))] sm:h-80 lg:h-full lg:min-h-[30rem] lg:border-l lg:border-t-0">
            <source
              type="image/webp"
              srcSet={[
                640,
                960,
                1200,
                1600,
              ].map((width) => `${shopifyImageWebp(post.image, width)} ${width}w`).join(", ")}
              sizes="(max-width: 1023px) 100vw, 42vw"
            />
            <img
              src={shopifyImage(post.image, 1600)}
              srcSet={[
                640,
                960,
                1200,
                1600,
              ].map((width) => `${shopifyImage(post.image, width)} ${width}w`).join(", ")}
              alt={post.imageAlt || post.title}
              className={`h-full w-full ${isGiftGuide ? "object-contain bg-white p-5" : "object-cover"}`}
              loading="eager"
              fetchpriority="high"
              decoding="async"
              width="1600"
              height="900"
              sizes="(max-width: 1023px) 100vw, 42vw"
            />
          </picture>
          </div>
        </section>

        {isGiftGuide && post.imageCaption && <p className="mx-auto max-w-[78rem] px-4 pt-3 text-sm text-[hsl(var(--hp-ink))] sm:px-6">{post.imageCaption}</p>}

        {/* Article Content */}
        <article id="article-content" tabIndex={-1} className="mx-auto max-w-[48rem] scroll-mt-28 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          {isGiftGuide ? <GiftGuideBody content={post.content} destination={post.cta.productPath} /> : <>
          {/* Quick Answer Box - AI SEO Optimization */}
          {post.content.quickAnswer && (
            <div className="quick-answer">
              <QuickAnswer
                question={post.content.quickAnswer.question}
                answer={post.content.quickAnswer.answer}
              />
            </div>
          )}

          {/* Introduction with drop cap effect */}
          <p className="post-intro mb-12 border-b border-[hsl(var(--after-hours-plum)/0.22)] pb-10 font-heading text-[clamp(1.5rem,3vw,2.15rem)] leading-[1.35] text-[hsl(var(--hp-ink))] first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-6xl first-letter:text-[hsl(var(--after-hours-copper))]">
            {renderInlineLinks(post.content.introduction)}
          </p>

          {post.content.stylistTip && <aside aria-label="Pro Stylist Tip" className="my-10 border-l-4 border-[hsl(var(--after-hours-copper))] bg-[hsl(var(--hp-lavender))] p-6">
            <h2 className="font-heading text-2xl">Pro Stylist Tip</h2>
            <p className="mt-3 leading-7">{renderInlineLinks(post.content.stylistTip)}</p>
          </aside>}

          {/* Content Sections */}
          {post.content.sections.map((section, index) => (
            <div key={index} className="reveal mb-16">
              <p className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--hp-ink)/0.72)]">{String(index + 1).padStart(2, "0")} /</p>
              <h2 className="mb-5 mt-4 max-w-[28ch] font-heading text-[clamp(1.65rem,3vw,2.6rem)] font-normal leading-[1.15] tracking-[-0.025em] text-[hsl(var(--hp-ink))]">
                {section.heading}
              </h2>
              <p className="max-w-[65ch] text-[1.06rem] leading-8 text-[hsl(var(--hp-ink)/0.78)]">
                {renderInlineLinks(section.content)}
              </p>
              {section.subsections?.map((item, subIndex) => <div key={subIndex} className="mt-7">
                <h3 className="font-heading text-xl">{item.heading}</h3>
                <p className="mt-3 leading-8">{renderInlineLinks(item.content)}</p>
              </div>)}
              {section.bullets?.length > 0 && <ul className="mt-5 list-disc space-y-2 pl-6">{section.bullets.map((item, itemIndex) => <li key={itemIndex}>{renderInlineLinks(item)}</li>)}</ul>}
              {section.steps?.length > 0 && <ol className="mt-5 list-decimal space-y-2 pl-6">{section.steps.map((item, itemIndex) => <li key={itemIndex}>{renderInlineLinks(item)}</li>)}</ol>}

              {/* Keep the product shortcut usable on short and long guides. */}
              {index === Math.min(2, post.content.sections.length - 1) && post.content.productModule && (
                <div id="article-products" tabIndex={-1} className="scroll-mt-28">
                  <ProductModule
                    title={post.content.productModule.title}
                    products={post.content.productModule.products}
                  />
                </div>
              )}

              {/* Insert Lead Magnet after 5th section */}
              {index === 4 && <LeadMagnetBox />}

              {/* Insert CTA after 2nd section if available */}
              {index === 1 && post.cta && (
                <BlogCTA
                  type={post.cta.type}
                  servicePath={post.cta.servicePath}
                  productPath={post.cta.productPath}
                  customText={post.cta.customText}
                />
              )}
            </div>
          ))}

          {/* Key Takeaways - AI SEO Optimization */}
          {post.content.keyTakeaways && post.content.keyTakeaways.length > 0 && (
            <KeyTakeaways items={post.content.keyTakeaways} />
          )}

          {/* Final CTA before FAQ */}
          {post.cta && (
            <BlogCTA
              type={post.cta.type}
              servicePath={post.cta.servicePath}
              productPath={post.cta.productPath}
              customText={post.cta.customText}
            />
          )}

          </>}

          {visibleFaqs.length > 0 && (
            <div className="reveal mt-20 border-t border-[hsl(var(--after-hours-plum)/0.24)] pt-10">
              <p className="after-hours-kicker text-[hsl(var(--hp-ink)/0.72)]">Questions from the chair</p>
              <h2 className="mb-8 mt-4 max-w-[12ch] font-heading text-[clamp(2.5rem,5vw,4.5rem)] font-normal leading-[0.95] tracking-[-0.045em] text-[hsl(var(--hp-ink))]">
                Frequently Asked Questions
              </h2>
              <div className="border-t border-[hsl(var(--after-hours-plum)/0.24)]">
                {visibleFaqs.map((faq, index) => (
                  <div key={index} className="border-b border-[hsl(var(--after-hours-plum)/0.2)] py-7">
                    <h3 className="font-heading text-xl font-normal text-[hsl(var(--hp-ink))]">
                      {faq.question}
                    </h3>
                    <p className="mb-4 mt-3 leading-7 text-[hsl(var(--hp-ink)/0.74)]">
                      {faq.answer}
                    </p>
                    <FaqFeedbackWidget question={faq.question} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Author bio, E-E-A-T anchor matching the Person JSON-LD */}
          <AuthorBio />

          {/* Back to Blog */}
          <div className="mt-12 pt-8 border-t border-border">
            <Link
              to="/blog"
              className="group inline-flex items-center gap-2 text-sm font-medium text-[hsl(var(--hp-ink))] transition-colors hover:text-[hsl(var(--after-hours-copper))]"
            >
              <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              Back to All Articles
            </Link>
          </div>
        </article>

        {/* Related Posts (same category) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <RelatedPosts currentSlug={post.slug} />
        </div>

        {/* Related services / collections (topic cluster) */}
        <RelatedContent
          topics={topicsForBlogPost(post.slug).map((t) => t.slug)}
          show={["service", "collection"]}
          heading="Related services & products"
          variant="editorial"
        />
      </main>

      <SocialShareBar url={currentUrl} title={post.title} />
      <Footer />
    </div>
  );
};

const blogPostLoaders = import.meta.glob("/src/data/blog-posts/*.tsx");

const BlogPost = () => {
  const { slug } = useParams();
  const loaderKey = slug ? `/src/data/blog-posts/${slug}.tsx` : null;
  const loader = loaderKey ? blogPostLoaders[loaderKey] : null;
  const [PostComponent, setPostComponent] = useState<null | ((props: any) => JSX.Element)>(null);
  const [loadError, setLoadError] = useState<unknown>(null);

  useEffect(() => {
    let cancelled = false;
    setPostComponent(null);
    setLoadError(null);

    if (!loader) return;

    loader()
      .then((mod: any) => {
        if (!cancelled) {
          setPostComponent(() => mod.default);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.error(`[BlogPost] Failed to load post module for ${loaderKey}:`, error);
          setLoadError(error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loader, loaderKey]);

  if (!loader) {
    return <UpdatePost blogHandle="blogs" basePath="/blog" />;
  }

  if (loadError) {
    return <Navigate to="/404" replace />;
  }

  if (!PostComponent) {
    return <div className="min-h-screen bg-background" aria-label="Loading" />;
  }

  return <PostComponent />;
};

export default BlogPost;
