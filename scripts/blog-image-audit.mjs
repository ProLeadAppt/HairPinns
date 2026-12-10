/**
 * Blog image check.
 * Fails when a published summary has no image or only the generic blog OG image.
 * Warns on held client photos and on priority posts with no in-body figure.
 * Existing file weights are warnings so older assets do not block the build.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const summaries = readFileSync(join(root, "src/data/blogSummaries.ts"), "utf8");
const priority = new Set([
  "whats-a-straight-up-smoothing-treatment",
  "truth-about-shampoo-after-straight-up-treatment",
  "keratin-vs-brazilian-blowout-vs-straight-up",
  "how-long-does-keratin-smoothing-last",
  "keratin-smoothing-sydney-prices-brands",
  "how-to-use-juuce-hair-products",
  "coloured-hair-care-routine",
]);
const failures = [];
const warnings = [];
const heldImports = new Set(
  [...summaries.matchAll(/import\s+(\w+)\s+from\s+["']([^"']+)["']/g)]
    .filter((match) => /qiqi-vega-comparison|straight-up-smoothing-hero|hair\.pinns_1773039624/.test(match[2]))
    .map((match) => match[1]),
);
const entries = [...summaries.matchAll(/slug:\s*['"]([^'"]+)['"][\s\S]*?image:\s*([^,\n]+)/g)];

for (const match of entries) {
  const slug = match[1];
  const image = match[2];
  if (/archived:\s*true/.test(match[0])) continue;
  if (!image.trim()) failures.push(`${slug}: no hero image`);
  if (image.includes("og-blog")) failures.push(`${slug}: generic og-blog hero`);
  if (/qiqi-vega-comparison|straight-up-smoothing-hero|hair\.pinns_1773039624/.test(image) || heldImports.has(image.trim())) {
    warnings.push(`${slug}: hero still points at a client photo that needs Jena's OK`);
  }
  if (!priority.has(slug)) continue;
  const postPath = join(root, "src/data/blog-posts", `${slug}.tsx`);
  try {
    const source = readFileSync(postPath, "utf8");
    if (!/figure:|beforeAfter:|<img/.test(source)) warnings.push(`${slug}: priority post has no in-body figure in the file`);
  } catch {
    warnings.push(`${slug}: priority post has no local file, so the page must supply a fallback photo`);
  }
}

for (const name of readdirSync(join(root, "src/assets/blog"))) {
  const bytes = statSync(join(root, "src/assets/blog", name)).size;
  if (bytes > 250 * 1024) warnings.push(`${name}: ${Math.round(bytes / 1024)}KB, over the 250KB hero guide`);
}

if (warnings.length) {
  console.warn(`Blog image audit warnings (${warnings.length}):`);
  warnings.slice(0, 40).forEach((line) => console.warn(`  ${line}`));
  if (warnings.length > 40) console.warn(`  ... ${warnings.length - 40} more`);
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`Blog image audit passed with ${warnings.length} warnings.`);
