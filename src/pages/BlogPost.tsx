import EventEditorial from "@/components/blog/EventEditorial";
import { useParams, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductModule from "@/components/blog/ProductModule";
import FaqFeedbackWidget from "@/components/FaqFeedbackWidget";
import BlogCTA from "@/components/blog/BlogCTA";
import RelatedPosts from "@/components/blog/RelatedPosts";
import AuthorBio from "@/components/blog/AuthorBio";
import GiftGuideBody from "@/components/blog/GiftGuideBody";
import DraftReviewNotice from "@/components/blog/DraftReviewNotice";
import QuickAnswer from "@/components/blog/QuickAnswer";
import KeyTakeaways from "@/components/blog/KeyTakeaways";
import ArticleFigure from "@/components/blog/ArticleFigure";
import BeforeAfter from "@/components/blog/BeforeAfter";
import BookPrompt from "@/components/blog/BookPrompt";
import PullQuote from "@/components/blog/PullQuote";
import JenaExplainsVideo from "@/components/media/JenaExplainsVideo";
import { blogJenaVideo } from "@/data/jenaExplainsVideos";
import SectionBody from "@/components/blog/SectionBody";
import SocialShareBar from "@/components/blog/SocialShareBar";
import PostLayout from "@/components/blog/PostLayout";
import SEOHead from "@/components/SEOHead";
import RelatedContent from "@/components/RelatedContent";
import { topicsForBlogPost } from "@/data/topicMap";
import { topicForPost } from "@/data/blogTopics";
import { factsForServicePath } from "@/data/serviceFacts";
import { renderInlineLinks } from "@/lib/renderInlineLinks";
import { buildMetaDescription } from "@/lib/metadata";
import { articleDates } from "@/lib/articleDates";
import { articleWordCount } from "@/lib/articleContent";
import { formatBlogDate, headingId, readTimeFromWords } from "@/lib/blogFormat";
import { isHeldClientPhoto } from "@/lib/blogPhotos";
import UpdatePost from "@/pages/UpdatePost";
import {
  generateOrganizationSchema,
  generateBlogPostSchema,
  generateBreadcrumbSchema,
  generateFAQPageSchema,
  generateJenaPersonSchema,
} from "@/lib/schema";

export const BlogPostTemplate = ({ post }: { post: any }) => {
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
  const topic = topicForPost(post.slug);
  const facts = post.content.quickFacts
    ? {
      title: post.content.quickFacts.title || topic?.title || post.title,
      rows: post.content.quickFacts.rows,
      bookHref: post.content.quickFacts.cta?.href || factsForServicePath(post.cta?.servicePath)?.bookHref,
      messageHref: factsForServicePath(post.cta?.servicePath)?.messageHref,
    }
    : factsForServicePath(post.cta?.servicePath);
  const visibleFaqs = post.content.faqSection ?? [];
  const currentUrl = `https://hairpinns.com/blog/${post.slug}`;
  const metaDescription = post.metaDescription?.trim() || buildMetaDescription(post.excerpt, {
    suffix: "Practical hair advice from Jena at Hair Pinns.",
  });
  const heroSrc = isHeldClientPhoto(post.image) ? topic?.image : post.image;
  const heroAlt = post.imageAlt || post.title;
  const crumb = [
    { name: "Home", url: "https://hairpinns.com" },
    { name: "Advice", url: "https://hairpinns.com/blog" },
    ...(topic ? [{ name: topic.title, url: `https://hairpinns.com/blog/topic/${topic.slug}` }] : []),
    { name: post.title, url: currentUrl },
  ];
  const schemas = [
    generateOrganizationSchema(),
    generateBlogPostSchema({
      title: post.title,
      description: post.excerpt,
      author: post.author,
      datePublished: dates.datePublished,
      dateModified: post.updatedDate || dates.datePublished,
      image: heroSrc || "https://hairpinns.com/og-default.jpg",
      url: currentUrl,
      wordCount,
      articleSection: topic?.title,
      about: post.cta?.servicePath?.includes("straight-up") ? "Straight Up Smoothing Treatment" : undefined,
    }),
    generateBreadcrumbSchema(crumb),
    ...(post.content.faqSection ? [generateFAQPageSchema(post.content.faqSection)] : []),
    ...(post.author === "Jena Pinn" ? [generateJenaPersonSchema()] : []),
  ];
  const contents = (post.content.sections || []).map((section: { heading: string }, index: number) => ({
    id: headingId(section.heading, index),
    label: section.heading,
  }));
  const hasFigure = (post.content.sections || []).some((section: { figure?: unknown }) => section.figure);
  const shortcuts = [
    { href: "#article-content", label: "Read the guide" },
    ...((post.content.productModule || isGiftGuide) ? [{ href: "#article-products", label: "See the product picks" }] : []),
  ];

  if (post.slug === "plan-hair-appointment-before-event") {
    return <EventEditorial post={post} seo={<SEOHead title={post.seoTitle} description={metaDescription} canonical={currentUrl} ogImage={heroSrc} ogType="article" hrefLang="en-AU" schemaJson={schemas} articleModifiedTime={post.updatedDate} />} />;
  }

  return (
    <PostLayout
      className="editorial-route"
      seo={(
        <SEOHead
          title={post.seoTitle || `${post.title} | Hair Pinns Blog`}
          description={metaDescription}
          canonical={currentUrl}
          ogImage={heroSrc || undefined}
          ogType="article"
          hrefLang="en-AU"
          schemaJson={schemas}
          articleModifiedTime={post.updatedDate}
        />
      )}
      title={post.title}
      excerpt={post.excerpt}
      author={post.author === "Jena Pinn" ? "Jena Pinn, hairdresser at Hair Pinns, Bangor" : post.author}
      dateLabel={formatBlogDate(post.publishedDate || post.date)}
      updatedLabel={dates.updatedLabel}
      updatedDate={post.updatedDate}
      readTime={readTimeFromWords(wordCount)}
      topic={topic}
      heroSrc={heroSrc}
      heroAlt={heroAlt}
      heroCaption={post.imageCaption}
      heroFocal={post.imageFocal}
      facts={facts?.bookHref ? facts : undefined}
      contents={contents}
      shortcuts={shortcuts}
      shareUrl={currentUrl}
      showBookBar={Boolean(facts)}
      banner={post.draftReview ? <DraftReviewNotice approver={post.draftReview.approver} items={post.draftReview.items} /> : undefined}
      after={(
        <>
          <div className="mx-auto max-w-[42rem] px-4 pb-8 sm:px-6">
            <p className="text-lg leading-7">Questions? Message Jena.</p>
            <Link to="/contact" className="mt-2 inline-flex min-h-11 items-center text-[hsl(var(--hp-purple))] underline">Contact the salon</Link>
          </div>
          <AuthorBio />
          <div className="mx-auto max-w-[42rem] px-4 pb-6 sm:px-6">
            <Link to="/blog" className="inline-flex min-h-11 items-center text-sm font-semibold underline">Back to Advice</Link>
          </div>
          <RelatedPosts currentSlug={post.slug} />
          <RelatedContent
            topics={topicsForBlogPost(post.slug).map((item) => item.slug)}
            show={["service", "collection"]}
            heading="Related services and products"
            variant="editorial"
          />
        </>
      )}
    >
      {isGiftGuide ? <GiftGuideBody content={post.content} destination={post.cta.productPath} /> : (
        <>
          {post.content.quickAnswer ? (
            <QuickAnswer question={post.content.quickAnswer.question} answer={post.content.quickAnswer.answer} />
          ) : null}
          <JenaExplainsVideo video={blogJenaVideo(post.slug)} />
          <p className="mb-10 max-w-[68ch] text-[1.125rem] leading-[1.75] text-pretty">{renderInlineLinks(post.content.introduction)}</p>
          {post.content.pullQuote ? <PullQuote quote={post.content.pullQuote} /> : null}
          {post.content.beforeAfter ? <BeforeAfter {...post.content.beforeAfter} /> : null}
          {post.content.stylistTip ? (
            <aside aria-label="From Jena" className="my-8 bg-[hsl(var(--hp-lavender))] p-5">
              <h2 className="font-heading text-2xl">From Jena</h2>
              <p className="mt-3 text-[1.125rem] leading-[1.7]">{renderInlineLinks(post.content.stylistTip)}</p>
            </aside>
          ) : null}
          {(post.content.sections || []).map((section: any, index: number) => (
            <section key={section.heading} id={headingId(section.heading, index)} className="mb-16 scroll-mt-28">
              <h2 className="mb-4 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-medium leading-[1.2] tracking-[-0.01em] text-balance">
                {section.heading}
              </h2>
              {section.content ? <SectionBody text={section.content} /> : null}
              {section.subsections?.map((item: { heading: string; content: string }) => (
                <div key={item.heading} className="mt-6">
                  <h3 className="font-heading text-xl font-semibold leading-[1.3]">{item.heading}</h3>
                  <div className="mt-3"><SectionBody text={item.content} /></div>
                </div>
              ))}
              {section.bullets?.length > 0 ? (
                <ul className="my-5 list-disc space-y-2 pl-6 text-[1.125rem] leading-[1.7]">
                  {section.bullets.map((item: string) => <li key={item}>{renderInlineLinks(item)}</li>)}
                </ul>
              ) : null}
              {section.steps?.length > 0 ? (
                <ol className="my-5 list-decimal space-y-2 pl-6 text-[1.125rem] leading-[1.7]">
                  {section.steps.map((item: string) => <li key={item}>{renderInlineLinks(item)}</li>)}
                </ol>
              ) : null}
              {section.figure ? <ArticleFigure figure={section.figure} /> : null}
              {section.callout ? (
                <aside className="my-6 bg-[hsl(var(--hp-lavender))] p-5">
                  <h3 className="font-heading text-xl">{section.callout.title}</h3>
                  <p className="mt-2 text-[1.125rem] leading-[1.7]">{section.callout.body}</p>
                </aside>
              ) : null}
              {index === 1 && !hasFigure && topic?.image && topic.image !== heroSrc ? (
                <ArticleFigure figure={{ src: topic.image, alt: topic.imageAlt, caption: `${topic.title} at Hair Pinns.` }} />
              ) : null}
              {index === Math.min(2, post.content.sections.length - 1) && post.content.productModule ? (
                <div id="article-products" className="scroll-mt-28">
                  <ProductModule title={post.content.productModule.title} products={post.content.productModule.products} />
                </div>
              ) : null}
              {index === 1 && post.cta ? (
                <BlogCTA type={post.cta.type} servicePath={post.cta.servicePath} productPath={post.cta.productPath} customText={post.cta.customText} />
              ) : null}
              {index === 2 && facts ? <BookPrompt facts={facts} placement="blog_mid_article" /> : null}
            </section>
          ))}
          {post.content.closing ? <p className="mb-8 text-[1.125rem] leading-[1.7]">{renderInlineLinks(post.content.closing)}</p> : null}
          {post.content.keyTakeaways?.length > 0 ? <KeyTakeaways items={post.content.keyTakeaways} /> : null}
          {post.cta ? (
            <BlogCTA type={post.cta.type} servicePath={post.cta.servicePath} productPath={post.cta.productPath} customText={post.cta.customText} />
          ) : null}
          {facts ? <BookPrompt facts={facts} placement="blog_end_article" /> : null}
          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-[hsl(var(--hp-ink)/0.14)] pt-6">
            <p className="text-sm font-semibold">Share this guide</p>
            <SocialShareBar url={currentUrl} title={post.seoTitle || post.title} variant="inline" />
          </div>
        </>
      )}
      {visibleFaqs.length > 0 ? (
        <div className="mt-12 border-t border-[hsl(var(--hp-ink)/0.14)] pt-8">
          <h2 className="mb-4 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-medium">Questions from the chair</h2>
          {visibleFaqs.map((faq: { question: string; answer: string }) => (
            <details key={faq.question} className="border-b border-[hsl(var(--hp-ink)/0.14)] py-3">
              <summary className="min-h-11 cursor-pointer font-heading text-xl">{faq.question}</summary>
              <p className="mb-4 mt-3 text-[1.125rem] leading-[1.7]">{renderInlineLinks(faq.answer)}</p>
              <FaqFeedbackWidget question={faq.question} />
            </details>
          ))}
        </div>
      ) : null}
    </PostLayout>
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
        if (!cancelled) setPostComponent(() => mod.default);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error(`[BlogPost] Failed to load post module for ${loaderKey}:`, error);
          setLoadError(error);
        }
      });
    return () => { cancelled = true; };
  }, [loader, loaderKey]);

  if (!loader) return <UpdatePost blogHandle="blogs" basePath="/blog" />;
  if (loadError) return <Navigate to="/404" replace />;
  if (!PostComponent) return <div className="min-h-screen bg-background" aria-label="Loading" />;
  return <PostComponent />;
};

export default BlogPost;
