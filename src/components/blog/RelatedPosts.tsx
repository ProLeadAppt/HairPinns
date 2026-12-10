import { blogSummaries, type BlogSummary } from "@/data/blogSummaries";
import { topicForPost } from "@/data/blogTopics";
import BlogCard from "./BlogCard";

interface RelatedPostsProps {
  currentSlug: string;
  limit?: number;
}

export function relatedSummaries(currentSlug: string, limit = 3): BlogSummary[] {
  const topic = topicForPost(currentSlug);
  const picked: BlogSummary[] = [];
  const seen = new Set<string>([currentSlug]);
  const take = (slug: string) => {
    if (seen.has(slug) || picked.length >= limit) return;
    const post = blogSummaries.find((item) => item.slug === slug && !item.archived);
    if (!post) return;
    seen.add(slug);
    picked.push(post);
  };
  topic?.slugs.forEach(take);
  blogSummaries.forEach((post) => take(post.slug));
  return picked;
}

const RelatedPosts = ({ currentSlug, limit = 3 }: RelatedPostsProps) => {
  const relatedPosts = relatedSummaries(currentSlug, limit);
  if (relatedPosts.length === 0) return null;

  return (
    <section className="mx-auto max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8" aria-labelledby="related-guides-title">
      <h2 id="related-guides-title" className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-medium leading-[1.2] tracking-[-0.01em]">
        Related guides
      </h2>
      <div className="mt-6 grid gap-8 md:grid-cols-3">
        {relatedPosts.map((post) => <BlogCard key={post.slug} post={post} />)}
      </div>
    </section>
  );
};

export default RelatedPosts;
