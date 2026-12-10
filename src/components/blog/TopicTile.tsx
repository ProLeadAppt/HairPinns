import { Link } from "react-router-dom";
import type { BlogTopic } from "@/data/blogTopics";
import { isHeldClientPhoto } from "@/lib/blogPhotos";

export default function TopicTile({ topic, count }: { topic: BlogTopic; count: number }) {
  const held = isHeldClientPhoto(topic.image);
  return (
    <Link to={`/blog/topic/${topic.slug}`} className="group block text-[hsl(var(--hp-ink))] no-underline">
      <div className="aspect-square overflow-hidden bg-[hsl(var(--hp-lilac))] lg:aspect-[4/3]">
        {held ? (
          <div className="flex h-full items-end bg-[hsl(var(--hp-lilac))] p-4">
            <span className="font-heading text-xl">Hair Pinns</span>
          </div>
        ) : (
          <img
            src={topic.image}
            alt={topic.imageAlt}
            width="640"
            height="480"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-150 group-hover:scale-[1.02] motion-reduce:transform-none"
          />
        )}
      </div>
      <h3 className="mt-3 font-heading text-xl font-medium leading-[1.2] tracking-[-0.01em] text-balance">{topic.title}</h3>
      <p className="mt-1 text-[0.8125rem] font-medium tabular-nums text-[hsl(var(--hp-ink)/0.66)]">{count} {count === 1 ? "guide" : "guides"}</p>
      <p className="mt-1 hidden text-sm leading-6 text-[hsl(var(--hp-ink)/0.74)] sm:block">{topic.blurb}</p>
    </Link>
  );
}
