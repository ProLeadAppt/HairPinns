import { useState } from "react";
import type { JenaExplainsVideo as JenaExplainsVideoData } from "@/data/jenaExplainsVideos";

type JenaExplainsVideoProps = {
  video?: JenaExplainsVideoData | null;
};

const JenaExplainsVideo = ({ video }: JenaExplainsVideoProps) => {
  const [loaded, setLoaded] = useState(false);

  if (!video?.src) return null;

  const vertical = video.aspect === "9:16";

  return (
    <section
      className="border-y border-[hsl(var(--hp-lilac))] bg-[#fbf8fc] py-10"
      aria-labelledby="jena-explains-heading"
      data-jena-explains-video=""
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="jena-explains-heading" className="font-heading text-3xl text-[#1f1629]">
          Jena explains this product
        </h2>
        <div
          className={`relative mt-6 overflow-hidden bg-[hsl(var(--hp-lavender))] ${
            vertical ? "mx-auto aspect-[9/16] max-w-sm" : "aspect-video w-full"
          }`}
        >
          {loaded ? (
            <video
              className="h-full w-full object-cover"
              controls
              playsInline
              preload="metadata"
              poster={video.poster}
              src={video.src}
            >
              {video.title}
            </video>
          ) : (
            <button
              type="button"
              className="group relative block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]"
              onClick={() => setLoaded(true)}
              aria-label={`Play ${video.title}`}
            >
              <img
                src={video.poster}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
                decoding="async"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-[#1f1629]/25">
                <span className="inline-flex min-h-12 items-center bg-white px-5 text-sm font-semibold text-[#1f1629]">
                  Play video
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default JenaExplainsVideo;
