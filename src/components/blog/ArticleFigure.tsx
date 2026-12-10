import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import { isHeldClientPhoto } from "@/lib/blogPhotos";
import PhotoPlaceholder from "./PhotoPlaceholder";

export interface ArticleFigureData {
  src?: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  placeholder?: boolean;
}

export default function ArticleFigure({ figure }: { figure: ArticleFigureData }) {
  if (figure.placeholder || !figure.src || isHeldClientPhoto(figure.src)) {
    return <PhotoPlaceholder label={figure.alt} caption={figure.caption} />;
  }

  const width = figure.width ?? 1200;
  const height = figure.height ?? 800;
  return (
    <figure className="my-8">
      <picture>
        <source
          type="image/webp"
          srcSet={[640, 960, 1200].map((size) => `${shopifyImageWebp(figure.src!, size)} ${size}w`).join(", ")}
          sizes="(max-width: 1023px) 100vw, 42rem"
        />
        <img
          src={shopifyImage(figure.src, 1200)}
          alt={figure.alt}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          className="h-auto w-full bg-[hsl(var(--hp-lavender))] object-cover"
        />
      </picture>
      {figure.caption ? <figcaption className="mt-3 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{figure.caption}</figcaption> : null}
    </figure>
  );
}
