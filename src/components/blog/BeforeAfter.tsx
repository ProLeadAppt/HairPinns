interface BeforeAfterProps {
  beforeImage: string;
  afterImage: string;
  beforeAlt: string;
  afterAlt: string;
  beforeWidth?: number;
  beforeHeight?: number;
  afterWidth?: number;
  afterHeight?: number;
  caption?: string;
}

const BeforeAfter = ({
  beforeImage,
  afterImage,
  beforeAlt,
  afterAlt,
  beforeWidth = 1200,
  beforeHeight = 1600,
  afterWidth = 1200,
  afterHeight = 1063,
  caption,
}: BeforeAfterProps) => (
  <figure className="my-10">
    <div className="grid gap-4 md:grid-cols-2">
      {[
        { src: beforeImage, alt: beforeAlt, label: "Before", width: beforeWidth, height: beforeHeight },
        { src: afterImage, alt: afterAlt, label: "After", width: afterWidth, height: afterHeight },
      ].map((image) => (
        <div key={image.label} className="bg-[hsl(var(--hp-lavender))]">
          <img
            src={image.src}
            alt={image.alt}
            className="h-auto w-full"
            loading="lazy"
            decoding="async"
            width={image.width}
            height={image.height}
          />
          <p className="px-4 py-3 text-sm font-semibold text-[hsl(var(--hp-ink))]">{image.label}</p>
        </div>
      ))}
    </div>
    {caption ? <figcaption className="mt-4 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{caption}</figcaption> : null}
  </figure>
);

export default BeforeAfter;
