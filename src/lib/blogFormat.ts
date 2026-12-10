export type SectionBlock =
  | { type: "p"; text: string }
  | { type: "list"; items: string[] };

const BULLET_LINE = /^[•*-]\s+/;

export function splitSectionContent(text: string): SectionBlock[] {
  const blocks: SectionBlock[] = [];
  const chunks = text.split(/\n\n+/).map((chunk) => chunk.trim()).filter(Boolean);

  for (const chunk of chunks) {
    const lines = chunk.split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length > 0 && lines.every((line) => BULLET_LINE.test(line))) {
      blocks.push({ type: "list", items: lines.map((line) => line.replace(BULLET_LINE, "")) });
      continue;
    }

    let paragraph: string[] = [];
    let items: string[] = [];
    const flushParagraph = () => {
      if (paragraph.length === 0) return;
      blocks.push({ type: "p", text: paragraph.join(" ") });
      paragraph = [];
    };
    const flushList = () => {
      if (items.length === 0) return;
      blocks.push({ type: "list", items: [...items] });
      items = [];
    };

    for (const line of lines) {
      if (BULLET_LINE.test(line)) {
        flushParagraph();
        items.push(line.replace(BULLET_LINE, ""));
      } else {
        flushList();
        paragraph.push(line);
      }
    }
    flushParagraph();
    flushList();
  }

  return blocks;
}

export function formatBlogDate(value: string): string {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Australia/Sydney",
  }).format(new Date(parsed));
}

export function readTimeFromWords(words: number): string {
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

export function readTimeFromText(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return readTimeFromWords(words);
}

export function headingId(heading: string, index: number): string {
  const base = heading
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || `section-${index + 1}`;
}
