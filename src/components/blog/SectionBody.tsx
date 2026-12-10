import { splitSectionContent } from "@/lib/blogFormat";
import { renderInlineLinks } from "@/lib/renderInlineLinks";

const prose = "max-w-[68ch] text-[1.125rem] leading-[1.7] text-pretty text-[hsl(var(--hp-ink)/0.88)]";

export default function SectionBody({ text }: { text: string }) {
  const blocks = splitSectionContent(text);
  if (blocks.length === 0) return null;
  return (
    <>
      {blocks.map((block, index) => block.type === "list" ? (
        <ul key={index} className={`my-5 list-disc space-y-2 pl-6 ${prose}`}>
          {block.items.map((item) => <li key={item}>{renderInlineLinks(item)}</li>)}
        </ul>
      ) : (
        <p key={index} className={`mb-5 ${prose}`}>{renderInlineLinks(block.text)}</p>
      ))}
    </>
  );
}
