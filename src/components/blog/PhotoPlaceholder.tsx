interface PhotoPlaceholderProps {
  label: string;
  caption?: string;
  ratio?: "video" | "square" | "four";
}

const ratioClass = {
  video: "aspect-[4/3] lg:aspect-video",
  square: "aspect-square",
  four: "aspect-[4/3]",
};

/** Swap this block for a real photo once Jena sends one. */
export default function PhotoPlaceholder({ label, caption, ratio = "video" }: PhotoPlaceholderProps) {
  return (
    <figure className="my-8">
      <div
        role="img"
        aria-label={label}
        className={`flex items-end bg-[hsl(var(--hp-lilac))] px-6 py-8 ${ratioClass[ratio]}`}
      >
        <div>
          <p className="font-heading text-2xl text-[hsl(var(--hp-ink))]">Hair Pinns</p>
          <p className="mt-2 max-w-[36ch] text-sm leading-6 text-[hsl(var(--hp-ink)/0.78)]">{label}</p>
        </div>
      </div>
      {caption ? <figcaption className="mt-3 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{caption}</figcaption> : null}
    </figure>
  );
}
