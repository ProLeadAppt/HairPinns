import { Link } from "react-router-dom";
import type { BlogSummary } from "@/data/blogSummaries";
import { topicForPost } from "@/data/blogTopics";
import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
import { isHeldClientPhoto } from "@/lib/blogPhotos";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";

export default function JournalFeature({ post }: { post: BlogSummary }) {
  const topic = topicForPost(post.slug);
  const held = isHeldClientPhoto(post.image);
  const showPhoto = Boolean(post.image) && !held;
  const alt = post.imageAlt || post.title;

  return (
    <article className="grid items-end gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)] lg:gap-12">
      <Link to={`/blog/${post.slug}`} className="block text-[hsl(var(--hp-ink))] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--hp-purple))]">
        <div className="overflow-hidden bg-[hsl(var(--hp-lilac))]">
          {showPhoto ? (
            <picture>
              <source
                type="image/webp"
                srcSet={[480, 720, 960, 1200].map((width) => `${shopifyImageWebp(post.image, width)} ${width}w`).join(", ")}
                sizes="(max-width: 1023px) 100vw, 58vw"
              />
              <img
                src={shopifyImage(post.image, 1200)}
                alt={alt}
                width="1000"
                height="886"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/5] w-full object-cover sm:aspect-[4/3]"
              />
            </picture>
          ) : (
            <div className="flex aspect-[4/5] items-end bg-[hsl(var(--hp-lilac))] p-6 font-heading text-3xl text-[hsl(var(--hp-ink))] sm:aspect-[4/3]" role="img" aria-label={alt}>Hair Pinns</div>
          )}
        </div>
      </Link>
      <div>
        <p className="text-[0.8125rem] font-medium tracking-[0.08em] text-[hsl(var(--hp-purple))] uppercase">{topic?.title || "Featured"}</p>
        <h2 className="mt-3 font-heading text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-balance">
          <Link to={`/blog/${post.slug}`} className="text-[hsl(var(--hp-ink))] no-underline hover:underline">{post.title}</Link>
        </h2>
        <p className="mt-4 max-w-[36ch] text-lg leading-7">{post.excerpt}</p>
        <p className="mt-3 text-sm tabular-nums text-[hsl(var(--hp-ink)/0.82)]">{post.readTime}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/blog/${post.slug}`} className="inline-flex min-h-11 items-center border border-[hsl(var(--hp-ink)/0.3)] px-5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--hp-purple))]">
            Read the guide
          </Link>
          <a
            href={BOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackBookingClick("blog_feature", window.location.pathname)}
            className="inline-flex min-h-11 items-center bg-[hsl(var(--hp-purple))] px-5 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--hp-ink))]"
          >
            Book now
          </a>
        </div>
      </div>
    </article>
  );
}
