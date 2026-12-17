import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import SocialShareBar from "@/components/blog/SocialShareBar";
import QuickFactsCard from "@/components/blog/QuickFactsCard";
import ArticleContents, { ArticleContentsMobile, type ContentItem } from "@/components/blog/ArticleContents";
import PostHero from "@/components/blog/PostHero";
import ProgressBar from "@/components/blog/ProgressBar";
import { trackBookingClick } from "@/config/bookingConfig";
import { useFloatingActions } from "@/contexts/FloatingActionsContext";
import type { BlogTopic } from "@/data/blogTopics";
import type { QuickFacts } from "@/data/serviceFacts";

export interface PostShortcut {
  href: string;
  label: string;
}

interface PostLayoutProps {
  className?: string;
  seo: ReactNode;
  title: string;
  excerpt?: string;
  author: string;
  dateLabel: string;
  updatedLabel?: string;
  updatedDate?: string;
  readTime: string;
  topic?: BlogTopic;
  heroSrc?: string;
  heroAlt: string;
  heroCaption?: string;
  heroFocal?: string;
  facts?: QuickFacts;
  contents: ContentItem[];
  shortcuts?: PostShortcut[];
  shareUrl: string;
  showBookBar?: boolean;
  banner?: ReactNode;
  children: ReactNode;
  after?: ReactNode;
}

export default function PostLayout({
  className = "",
  seo,
  title,
  excerpt,
  author,
  dateLabel,
  updatedLabel,
  updatedDate,
  readTime,
  topic,
  heroSrc,
  heroAlt,
  heroCaption,
  heroFocal,
  facts,
  contents,
  shortcuts,
  shareUrl,
  showBookBar,
  banner,
  children,
  after,
}: PostLayoutProps) {
  const { dockRef, setDockVisible } = useFloatingActions();
  const [barReady, setBarReady] = useState(false);
  const bookBar = Boolean(showBookBar && facts);

  useEffect(() => {
    if (!bookBar) {
      setBarReady(false);
      setDockVisible(false);
      return;
    }
    const update = () => setBarReady(window.scrollY > 420);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      setDockVisible(false);
    };
  }, [bookBar, setDockVisible]);

  useEffect(() => {
    setDockVisible(bookBar && barReady);
  }, [bookBar, barReady, setDockVisible]);

  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Advice", href: "/blog" },
    ...(topic ? [{ label: topic.title, href: `/blog/topic/${topic.slug}` }] : []),
    { label: title },
  ];

  return (
    <div className={`min-h-screen bg-[hsl(var(--after-hours-paper))] text-[hsl(var(--hp-ink))] ${bookBar ? "pb-28 lg:pb-0" : ""} ${className}`}>
      {seo}
      <ProgressBar />
      <Header />
      {banner}
      <div className="border-b border-[hsl(var(--hp-ink)/0.16)] bg-[hsl(var(--hp-lavender))] px-4 pt-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[78rem]">
          <Breadcrumbs items={crumbs} variant="dark" className="[&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center" />
        </div>
      </div>
      <main id="main-content" tabIndex={-1} data-blog-article="">
        <header className="mx-auto max-w-[48rem] px-4 pb-2 pt-8 sm:px-6 lg:px-8 lg:pt-12">
          {topic ? (
            <Link to={`/blog/topic/${topic.slug}`} className="inline-flex min-h-11 items-center text-[0.8125rem] font-medium tracking-[0.06em] text-[hsl(var(--hp-purple))] uppercase">
              {topic.title}
            </Link>
          ) : null}
          <h1 id="article-title" className="mt-3 font-heading text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-balance">
            {title}
          </h1>
          {excerpt ? <p className="mt-4 max-w-[62ch] text-lg leading-7 text-pretty text-[hsl(var(--hp-ink)/0.78)]">{excerpt}</p> : null}
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[hsl(var(--hp-ink)/0.14)] py-3 text-[0.8125rem]">
            <span>By {author}</span>
            <span className="tabular-nums">{dateLabel}</span>
            {updatedLabel ? (
              <span className="text-[hsl(var(--hp-ink)/0.62)]">
                Updated <time dateTime={updatedDate}>{updatedLabel}</time>
              </span>
            ) : null}
            <span className="tabular-nums">{readTime}</span>
            <SocialShareBar url={shareUrl} title={title} variant="inline" />
          </div>
          {shortcuts && shortcuts.length > 0 ? (
            <nav aria-label="Article shortcuts" className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-[hsl(var(--hp-purple))]">
              {shortcuts.map((shortcut) => (
                <a key={shortcut.href} href={shortcut.href} className="inline-flex min-h-11 items-center underline underline-offset-4">
                  {shortcut.label}
                </a>
              ))}
            </nav>
          ) : null}
        </header>

        <PostHero src={heroSrc} alt={heroAlt} caption={heroCaption} focal={heroFocal} />

        <div className="mx-auto grid max-w-[78rem] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[14rem_minmax(0,68ch)] lg:gap-12 lg:px-8 lg:py-16 xl:grid-cols-[14rem_minmax(0,68ch)_18rem]">
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <ArticleContents items={contents} />
            </div>
          </div>
          <div className="min-w-0" id="article-content">
            <ArticleContentsMobile items={contents} />
            {facts ? <div className="mb-8 lg:hidden"><QuickFactsCard facts={facts} /></div> : null}
            {children}
          </div>
          {facts ? (
            <div className="hidden xl:block">
              <div className="sticky top-24">
                <QuickFactsCard facts={facts} />
              </div>
            </div>
          ) : <div className="hidden xl:block" />}
        </div>
        {after}
      </main>
      {bookBar && barReady ? (
        <div ref={dockRef} className="fixed inset-x-0 bottom-0 z-40 border-t border-[hsl(var(--hp-ink)/0.12)] bg-[hsl(var(--after-hours-paper))] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
          <a
            href={facts.bookHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackBookingClick("blog_sticky_book", window.location.pathname)}
            className="flex h-14 items-center justify-center bg-[hsl(var(--hp-purple))] text-base font-semibold text-white"
          >
            Book now
          </a>
        </div>
      ) : null}
      <Footer />
    </div>
  );
}
