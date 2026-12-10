import { shopifyImage, shopifyImageWebp } from "@/lib/shopifyImage";
import { isHeldClientPhoto } from "@/lib/blogPhotos";
import PhotoPlaceholder from "./PhotoPlaceholder";

interface PostHeroProps {
  src?: string;
  alt: string;
  caption?: string;
  focal?: string;
  width?: number;
  height?: number;
}

export default function PostHero({ src, alt, caption, focal, width = 1600, height = 900 }: PostHeroProps) {
  if (!src || isHeldClientPhoto(src)) {
    return <PhotoPlaceholder label={alt} caption={caption || "Photo coming. This space is ready for a salon photo."} />;
  }

  return (
    <figure className="mx-auto mt-8 max-w-[78rem] px-4 sm:px-6 lg:px-8">
      <picture className="block overflow-hidden bg-[hsl(var(--hp-lilac))]">
        <source
          type="image/webp"
          srcSet={[640, 960, 1200, 1600].map((size) => `${shopifyImageWebp(src, size)} ${size}w`).join(", ")}
          sizes="(max-width: 1023px) 100vw, 78rem"
        />
        <img
          src={shopifyImage(src, 1600)}
          srcSet={[640, 960, 1200, 1600].map((size) => `${shopifyImage(src, size)} ${size}w`).join(", ")}
          alt={alt}
          width={width}
          height={height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          style={focal ? { objectPosition: focal } : undefined}
          className="aspect-[4/3] w-full object-cover lg:aspect-video"
        />
      </picture>
      {caption ? <figcaption className="mt-3 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{caption}</figcaption> : null}
    </figure>
  );
}
