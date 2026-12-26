import { Link } from "react-router-dom";
import { blogSummaries } from "@/data/blogSummaries";
import { blogTopics, straightUpGuideSlugs } from "@/data/blogTopics";

const titleFor = (slug: string) => blogSummaries.find((post) => post.slug === slug)?.title || slug.replace(/-/g, " ");

export default function ServiceGuides({ categorySlug }: { categorySlug: string }) {
  const topic = blogTopics.find((item) =>
    item.serviceHub?.href.includes(`/services/${categorySlug}`)
    || (categorySlug === "smoothing" && item.slug === "smoothing"),
  );
  if (!topic) return null;
  const slugs = categorySlug === "smoothing" ? [...straightUpGuideSlugs] : topic.slugs.slice(0, 5);

  return (
    <section className="bg-[hsl(var(--after-hours-paper))] text-[hsl(var(--hp-ink))]" aria-labelledby="service-guides-title">
      <div className="mx-auto max-w-[78rem] px-4 py-14 sm:px-6 lg:px-8">
        <h2 id="service-guides-title" className="font-heading text-3xl font-medium tracking-[-0.02em] text-balance">Read the guides</h2>
        <p className="mt-3 max-w-[48ch] text-base leading-7 text-[hsl(var(--hp-ink)/0.74)]">{topic.blurb}</p>
        <ul className="mt-6 border-t border-[hsl(var(--hp-ink)/0.14)]">
          {slugs.map((slug) => (
            <li key={slug} className="border-b border-[hsl(var(--hp-ink)/0.14)]">
              <Link to={`/blog/${slug}`} className="flex min-h-11 items-center justify-between gap-4 py-3 text-[hsl(var(--hp-ink))] no-underline hover:text-[hsl(var(--hp-purple))]">
                <span className="font-heading text-xl leading-snug">{titleFor(slug)}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
