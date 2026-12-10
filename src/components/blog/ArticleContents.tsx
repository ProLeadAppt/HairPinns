export interface ContentItem {
  id: string;
  label: string;
}

export default function ArticleContents({ items }: { items: ContentItem[] }) {
  if (items.length < 4) return null;
  return (
    <nav aria-label="On this page">
      <p className="text-[0.8125rem] font-medium text-[hsl(var(--hp-ink)/0.62)]">On this page</p>
      <ol className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="inline-flex min-h-11 items-center text-sm leading-5 text-[hsl(var(--hp-ink))] underline-offset-4 hover:text-[hsl(var(--hp-purple))] hover:underline">
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ArticleContentsMobile({ items }: { items: ContentItem[] }) {
  if (items.length < 4) return null;
  return (
    <details className="mb-8 border border-[hsl(var(--hp-ink)/0.16)] bg-[hsl(var(--after-hours-paper))] lg:hidden">
      <summary className="min-h-11 cursor-pointer px-4 py-3 text-sm font-semibold">On this page</summary>
      <ol className="space-y-1 px-4 pb-4">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className="inline-flex min-h-11 items-center text-sm underline-offset-4 hover:underline">{item.label}</a>
          </li>
        ))}
      </ol>
    </details>
  );
}
