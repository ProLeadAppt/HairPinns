import { ENTITY_REGISTRY } from "@/config/entityRegistry";
import { getPublishableProofById } from "@/config/proofRegistry";

const formatCount = (count: number) => count.toLocaleString("en-AU");

const ReviewProofWall = () => {
  const fresha = getPublishableProofById("fresha-venue-rating");
  const google = getPublishableProofById("google-venue-rating");
  const freshaRating = typeof fresha?.value?.rating === "number" ? fresha.value.rating.toFixed(1) : null;
  const freshaCount = typeof fresha?.value?.reviewCount === "number" ? formatCount(fresha.value.reviewCount) : null;
  const googleRating = typeof google?.value?.rating === "number" ? google.value.rating.toFixed(1) : null;
  const googleCount = typeof google?.value?.reviewCount === "number" ? formatCount(google.value.reviewCount) : null;

  return (
    <section className="bg-[hsl(var(--hp-lavender))] py-14 sm:py-16 lg:py-20" aria-labelledby="review-proof-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="review-proof-title"
          className="max-w-[16ch] font-heading text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#1f1629]"
        >
          What clients say after the chair and the parcel
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-[1.55] text-[#1f1629]/80">
          Hair Pinns publishes venue ratings from Fresha and Google. Read the live reviews on those profiles.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <article className="rounded-[1.25rem] bg-white p-6">
            <h3 className="font-heading text-2xl font-semibold text-[#1f1629]">Salon and QIQI clients</h3>
            <p className="mt-3 text-base leading-[1.55] text-[#1f1629]/80">
              Clients book Jena for colour, cuts and Straight Up smoothing in the Bangor salon.
            </p>
            {freshaRating && freshaCount ? (
              <p className="mt-5 text-lg font-semibold tabular-nums text-[#1f1629]">
                Fresha {freshaRating} from {freshaCount} reviews
              </p>
            ) : null}
            <a
              href={ENTITY_REGISTRY.profiles.fresha.reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
            >
              Read Fresha reviews
            </a>
          </article>

          <article className="rounded-[1.25rem] bg-white p-6">
            <h3 className="font-heading text-2xl font-semibold text-[#1f1629]">Online hair care shoppers</h3>
            <p className="mt-3 text-base leading-[1.55] text-[#1f1629]/80">
              Shoppers order salon-tested Juuce, Pure Organic, QIQI and Wet Brush hair care packed in Bangor.
            </p>
            {googleRating && googleCount ? (
              <p className="mt-5 text-lg font-semibold tabular-nums text-[#1f1629]">
                Google {googleRating} from {googleCount} reviews
              </p>
            ) : null}
            <a
              href={ENTITY_REGISTRY.profiles.google.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
            >
              Read Google reviews
            </a>
          </article>
        </div>
      </div>
    </section>
  );
};

export default ReviewProofWall;
