import { blogSummaries, type BlogSummary } from "@/data/blogSummaries";
import { topicForPost } from "@/data/blogTopics";

export type BlogSearchResult = BlogSummary & {
  url: string;
  type: "article";
  score: number;
};

const SYNONYM_GROUPS = [
  ["straight up", "straightup", "smoothing", "keratin", "qiqi", "vega"],
  ["frizz", "humidity"],
  ["blonde", "foils", "toner"],
  ["gift", "christmas", "present"],
];

const PRIMARY_SMOOTHING = new Set([
  "whats-a-straight-up-smoothing-treatment",
  "truth-about-shampoo-after-straight-up-treatment",
  "how-long-does-keratin-smoothing-last",
  "keratin-vs-brazilian-blowout-vs-straight-up",
  "keratin-smoothing-sydney-prices-brands",
]);

const normalise = (value: string) => value
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .trim();

const haystack = (post: BlogSummary) => {
  const topic = topicForPost(post.slug);
  return normalise([
    post.title,
    post.excerpt,
    post.category,
    post.author,
    post.slug.replace(/-/g, " "),
    topic?.title,
    topic?.slug.replace(/-/g, " "),
    ...(topic?.keywords ?? []),
  ].filter(Boolean).join(" "));
};

const termAlts = (term: string) => {
  const group = SYNONYM_GROUPS.find((entry) => entry.includes(term));
  return group ?? [term];
};

export const blogMatchScore = (post: BlogSummary, query: string): number => {
  const phrase = normalise(query);
  if (!phrase) return 0;
  const hay = haystack(post);
  const title = normalise(post.title);
  let remaining = phrase;
  const groups = [];
  for (const group of SYNONYM_GROUPS) {
    const key = [...group].sort((a, b) => b.length - a.length).find((entry) => remaining.includes(entry));
    if (!key) continue;
    groups.push(group);
    remaining = remaining.replace(key, " ");
  }

  let score = 0;
  for (const group of groups) {
    if (!group.some((alt) => hay.includes(alt))) return 0;
    score += 6;
    if (group.some((alt) => title.includes(alt))) score += 8;
  }

  for (const term of remaining.split(/\s+/).filter(Boolean)) {
    const alts = termAlts(term);
    if (!alts.some((alt) => hay.includes(alt))) return 0;
    score += title.includes(term) ? 8 : 2;
    if (hay.includes(term)) score += 1;
  }

  const topic = topicForPost(post.slug);
  if (topic && groups.some((group) => group.some((alt) => topic.keywords.includes(alt) || topic.slug.includes(alt.split(" ")[0])))) {
    score += 10;
  }
  if (PRIMARY_SMOOTHING.has(post.slug) && groups.some((group) => group.includes("smoothing"))) score += 12;
  return score;
};

export const filterBlogSummaries = (posts: BlogSummary[], query: string): BlogSummary[] => {
  const phrase = normalise(query);
  if (!phrase) return posts;
  return posts
    .map((post, index) => ({ post, index, score: blogMatchScore(post, phrase) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.post);
};

export const searchBlogPosts = (query: string, limit = 12): BlogSearchResult[] => {
  const phrase = normalise(query);
  if (!phrase) return [];
  return blogSummaries
    .filter((post) => !post.archived)
    .map((post) => ({
      ...post,
      url: `/blog/${post.slug}`,
      type: "article" as const,
      score: blogMatchScore(post, phrase),
    }))
    .filter((post) => post.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
};
