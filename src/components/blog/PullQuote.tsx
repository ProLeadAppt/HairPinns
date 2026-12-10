export default function PullQuote({ quote }: { quote: string }) {
  return (
    <blockquote className="my-12 max-w-[28ch] border-l-2 border-[hsl(var(--hp-purple))] pl-5">
      <p className="font-heading text-[clamp(1.65rem,3vw,2.15rem)] font-medium leading-[1.2] tracking-[-0.02em] text-balance text-[hsl(var(--hp-ink))]">{quote}</p>
    </blockquote>
  );
}
