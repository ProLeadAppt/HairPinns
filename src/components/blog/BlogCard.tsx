import { Link } from "react-router-dom";
import type { BlogSummary } from "@/data/blogSummaries";
import { topicForPost } from "@/data/blogTopics";
import { formatBlogDate } from "@/lib/blogFormat";
import { isHeldClientPhoto } from "@/lib/blogPhotos";
import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";

interface BlogCardProps {
  post: BlogSummary;
  priority?: boolean;
}

export default function BlogCard({ post, priority = false }: BlogCardProps) {
  const topic = topicForPost(post.slug);
  const held = isHeldClientPhoto(post.image);
  const alt = post.imageAlt || post.title;

  return (
    <article className="border-t border-[hsl(var(--hp-ink)/0.12)] pt-4">
      <Link to={`/blog/${post.slug}`} className="flex gap-4 text-[hsl(var(--hp-ink))] no-underline md:block">
        <div className="h-24 w-24 shrink-0 overflow-hidden bg-[hsl(var(--hp-lilac))] md:aspect-[4/3] md:h-auto md:w-full">
          {held ? (
            <div className="flex h-full items-end p-3 font-heading text-lg">Hair Pinns</div>
          ) : (
            <picture>
              <source
                type="image/webp"
                srcSet={[240, 480, 720, 960].map((width) => `${shopifyImageWebp(post.image, width)} ${width}w`).join(", ")}
                sizes="(max-width: 767px) 96px, 33vw"
              />
              <img
                src={shopifyImage(post.image, 720)}
                alt={alt}
                width="960"
                height="720"
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
              />
            </picture>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[0.8125rem] font-medium text-[hsl(var(--hp-purple))]">{topic?.title || post.category}</p>
          <h3 className="mt-1 line-clamp-2 font-heading text-xl font-medium leading-[1.2] tracking-[-0.01em] text-balance">{post.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{post.excerpt}</p>
          <p className="mt-2 text-[0.8125rem] tabular-nums text-[hsl(var(--hp-ink)/0.62)]">{post.readTime} · {formatBlogDate(post.date)}</p>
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
