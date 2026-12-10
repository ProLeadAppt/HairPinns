import { Link } from "react-router-dom";
import type { BlogSummary } from "@/data/blogSummaries";
import { topicForPost } from "@/data/blogTopics";
import { formatBlogDate } from "@/lib/blogFormat";
import { isHeldClientPhoto } from "@/lib/blogPhotos";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";

interface BlogCardProps {
  post: BlogSummary;
  priority?: boolean;
  layout?: "regular" | "wide";
}

export default function BlogCard({ post, priority = false, layout = "regular" }: BlogCardProps) {
  const topic = topicForPost(post.slug);
  const held = isHeldClientPhoto(post.image);
  const showPhoto = Boolean(post.image) && !held;
  const alt = post.imageAlt || post.title;
  const wide = layout === "wide";

  return (
    <article className="border-t border-[hsl(var(--hp-ink)/0.12)] pt-4">
      <Link to={`/blog/${post.slug}`} className={`group text-[hsl(var(--hp-ink))] no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--hp-purple))] ${wide ? "grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-end" : "flex gap-4 md:block"}`}>
        <div className={wide ? "overflow-hidden bg-[hsl(var(--hp-lilac))]" : "h-24 w-24 shrink-0 overflow-hidden bg-[hsl(var(--hp-lilac))] md:aspect-[4/3] md:h-auto md:w-full"}>
          {showPhoto ? (
            <picture>
              <source
                type="image/webp"
                srcSet={[240, 480, 720, 960].map((width) => `${shopifyImageWebp(post.image, width)} ${width}w`).join(", ")}
                sizes={wide ? "(max-width: 767px) 100vw, 50vw" : "(max-width: 767px) 96px, 33vw"}
              />
              <img
                src={shopifyImage(post.image, 720)}
                alt={alt}
                width="960"
                height="720"
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                className={`w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transform-none ${wide ? "aspect-[4/3]" : "h-full"}`}
              />
            </picture>
          ) : (
            <div className={`flex items-end bg-[hsl(var(--hp-lilac))] p-3 font-heading text-lg text-[hsl(var(--hp-ink))] ${wide ? "aspect-[4/3]" : "h-full"}`} role="img" aria-label={alt}>Hair Pinns</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[0.8125rem] font-medium text-[hsl(var(--hp-purple))]">{topic?.title || post.category}</p>
          <h3 className={`mt-1 font-heading font-medium leading-[1.2] tracking-[-0.01em] text-balance ${wide ? "text-[clamp(1.75rem,3vw,2.5rem)]" : "line-clamp-2 text-xl"}`}>{post.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{post.excerpt}</p>
          <p className="mt-2 text-sm tabular-nums text-[hsl(var(--hp-ink)/0.82)]">{post.readTime} · {formatBlogDate(post.date)}</p>
        </div>
      </Link>
      {topic?.serviceHub ? (
        <Link to={topic.serviceHub.href} className="mt-2 inline-flex min-h-11 items-center text-sm text-[hsl(var(--hp-purple))] underline underline-offset-4">
          Related service: {topic.serviceHub.label}
        </Link>
      ) : null}
    </article>
  );
}
