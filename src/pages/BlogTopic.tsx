import { Link, Navigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import SEOHead from "@/components/SEOHead";
import BlogCard from "@/components/blog/BlogCard";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import { blogSummaries } from "@/data/blogSummaries";
import { topicByKey, topicForPost } from "@/data/blogTopics";
import { useJournalPosts } from "@/hooks/useJournalPosts";
import { generateBlogItemListSchema, generateBreadcrumbSchema, generateCollectionPageSchema } from "@/lib/schema";
import { isHeldClientPhoto } from "@/lib/blogPhotos";

const TITLES: Record<string, string> = {
  smoothing: "Straight Up smoothing guides | Hair Pinns Bangor",
  colour: "Colour and blonde hair guides | Hair Pinns Bangor",
  everyday: "Everyday hair care guides | Hair Pinns Bangor",
  repair: "Repair and heat protection guides | Hair Pinns",
  seasons: "Summer and winter hair guides | Hair Pinns",
  "kids-events": "Kids, formals and event hair | Hair Pinns",
  "gifts-products": "Hair Gift Guides and Product Picks from Jena | Hair Pinns",
  salon: "Bangor salon guides | Hair Pinns",
};

const BlogTopic = () => {
  const { topic: topicSlug = "" } = useParams();
  const topic = topicByKey(topicSlug);
  const { posts, loading } = useJournalPosts();
  if (!topic) return <Navigate to="/blog" replace />;

  const matches = posts.filter((post) => topicForPost(post.slug)?.slug === topic.slug || topic.slugs.includes(post.slug));
  const questions = topic.slugs.flatMap((slug) => {
    const summary = blogSummaries.find((post) => post.slug === slug);
    if (!summary) return [];
    return [{ slug, title: summary.title }];
  }).slice(0, 6);
  const url = `https://hairpinns.com/blog/topic/${topic.slug}`;
  const description = (topic.metaDescription ?? `${topic.blurb} Written by Jena at Hair Pinns in Bangor.`).slice(0, 155);
  const heroHeld = isHeldClientPhoto(topic.image);

  return (
    <div className="editorial-route min-h-screen bg-[hsl(var(--after-hours-paper))] text-[hsl(var(--hp-ink))]" data-blog-topic-page="">
      <SEOHead
        title={TITLES[topic.slug] || `${topic.title} | Hair Pinns Bangor`}
        description={description}
        canonical={url}
        ogImage={heroHeld ? undefined : topic.image}
        ogType="website"
        schemaJson={[
          generateCollectionPageSchema({
            name: topic.title,
            description: topic.description,
            url,
            image: heroHeld ? undefined : topic.image,
            items: matches.map((post) => ({
              name: post.title,
              description: post.excerpt,
              url: `https://hairpinns.com/blog/${post.slug}`,
              image: post.image,
            })),
          }),
          generateBreadcrumbSchema([
            { name: "Home", url: "https://hairpinns.com/" },
            { name: "Advice", url: "https://hairpinns.com/blog" },
            { name: topic.title, url },
          ]),
          generateBlogItemListSchema(matches.map((post) => ({
            name: post.title,
            url: `https://hairpinns.com/blog/${post.slug}`,
            datePublished: post.date,
          }))),
        ]}
        prerenderReady={!loading}
      />
      <Header />
      <div className="border-b border-[hsl(var(--hp-ink)/0.16)] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[78rem]">
          <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Advice", href: "/blog" }, { label: topic.title }]} variant="dark" className="[&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center" />
        </div>
      </div>
      <main id="main-content" tabIndex={-1}>
        <section className="bg-[hsl(var(--hp-lavender))]">
          <div className="mx-auto grid max-w-[78rem] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-14">
            <div>
              <h1 className="font-heading text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-balance">{topic.title}</h1>
              <p className="mt-4 max-w-[42ch] text-lg leading-7">{topic.blurb}</p>
            </div>
            {heroHeld ? null : (
              <img src={topic.image} alt={topic.imageAlt} width="960" height="720" loading="eager" fetchPriority="high" decoding="async" sizes="(max-width: 1023px) 100vw, 42vw" className="aspect-[4/3] w-full object-cover" />
            )}
          </div>
        </section>
        {topic.serviceHub ? (
          <section className="mx-auto max-w-[78rem] px-4 py-8 sm:px-6 lg:px-8">
            <Link to={topic.serviceHub.href} className="flex min-h-11 items-center justify-between border border-[hsl(var(--hp-ink)/0.16)] bg-[hsl(var(--after-hours-cream))] px-5 py-4 no-underline">
              <span>
                <span className="block text-[0.8125rem] text-[hsl(var(--hp-purple))]">In the salon</span>
                <span className="font-heading text-2xl text-[hsl(var(--hp-ink))]">{topic.serviceHub.label}</span>
              </span>
              <span aria-hidden="true" className="text-[hsl(var(--hp-purple))]">→</span>
            </Link>
          </section>
        ) : null}
        <section className="mx-auto max-w-[78rem] px-4 pb-12 sm:px-6 lg:px-8" aria-labelledby="topic-guides-title">
          <h2 id="topic-guides-title" className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-medium">All guides</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {matches.map((post, index) => (
              <div key={post.slug} className={index === 0 ? "md:col-span-2 lg:col-span-3" : undefined}>
                <BlogCard post={post} priority={index === 0} layout={index === 0 ? "wide" : "regular"} />
              </div>
            ))}
          </div>
        </section>
        {questions.length > 0 ? (
          <section className="border-t border-[hsl(var(--hp-ink)/0.12)] bg-[hsl(var(--after-hours-cream))]">
            <div className="mx-auto max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8">
              <h2 className="font-heading text-3xl font-medium">Questions people ask</h2>
              <ul className="mt-4 border-t border-[hsl(var(--hp-ink)/0.14)]">
                {questions.map((item) => (
                  <li key={item.slug} className="border-b border-[hsl(var(--hp-ink)/0.14)]">
                    <Link to={`/blog/${item.slug}`} className="flex min-h-11 items-center py-3 text-[hsl(var(--hp-ink))] no-underline hover:text-[hsl(var(--hp-purple))]">{item.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}
        <section className="bg-[hsl(var(--hp-lavender))]">
          <div className="mx-auto flex max-w-[78rem] flex-col gap-4 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <h2 className="font-heading text-3xl font-medium">Still stuck? Book with Jena.</h2>
            <a
              href={BOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackBookingClick("blog_topic_close", window.location.pathname)}
              className="inline-flex min-h-11 items-center bg-[hsl(var(--hp-purple))] px-5 text-sm font-semibold text-white"
            >
              Book with Jena
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BlogTopic;
