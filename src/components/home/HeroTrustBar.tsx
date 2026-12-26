import { getPublishableProofById } from "@/config/proofRegistry";
import { ENTITY_REGISTRY } from "@/config/entityRegistry";

const REVIEWER_MARKS = [
  { initials: "HP", tone: "bg-[hsl(var(--hp-lilac))] text-[hsl(var(--hp-ink))]" },
  { initials: "JP", tone: "bg-[hsl(var(--hp-purple))] text-white" },
  { initials: "SU", tone: "bg-[hsl(var(--hp-lavender))] text-[hsl(var(--hp-purple))] ring-1 ring-[hsl(var(--hp-lilac))]" },
  { initials: "BN", tone: "bg-[#1f1629] text-[hsl(var(--hp-lavender))]" },
] as const;

const GoogleMark = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
    <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1C3.4 21.3 7.4 24 12 24z" />
    <path fill="#FBBC05" d="M5.4 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4V6.5H1.4C.5 8.2 0 10 0 12s.5 3.8 1.4 5.5l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.4 2.7 1.4 6.5l4 3.1C6.3 6.8 8.9 4.8 12 4.8z" />
  </svg>
);

const formatCount = (count: number) => count.toLocaleString("en-AU");

const HeroTrustBar = () => {
  const fresha = getPublishableProofById("fresha-venue-rating");
  const google = getPublishableProofById("google-venue-rating");
  const freshaRating = typeof fresha?.value?.rating === "number" ? fresha.value.rating.toFixed(1) : null;
  const freshaCount = typeof fresha?.value?.reviewCount === "number" ? formatCount(fresha.value.reviewCount) : null;
  const googleRating = typeof google?.value?.rating === "number" ? google.value.rating.toFixed(1) : null;
  const googleCount = typeof google?.value?.reviewCount === "number" ? formatCount(google.value.reviewCount) : null;

  return (
    <div className="mb-5 flex max-w-full flex-wrap items-center gap-x-3 gap-y-2 sm:mb-6">
      <div className="flex items-center" aria-hidden="true">
        {REVIEWER_MARKS.map((mark, index) => (
          <span
            key={mark.initials}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-[0.58rem] font-semibold ${mark.tone} ${index === 0 ? "" : "-ml-2"} ring-2 ring-[hsl(var(--hp-lavender))]`}
          >
            {mark.initials}
          </span>
        ))}
      </div>
      <p className="m-0 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] leading-5 text-[#1f1629] sm:text-[0.8rem]">
        {freshaRating && freshaCount ? (
          <a
            href={ENTITY_REGISTRY.profiles.fresha.reviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold tabular-nums text-[#1f1629] underline-offset-4 hover:underline"
          >
            Fresha {freshaRating} from {freshaCount} reviews
          </a>
        ) : null}
        {freshaRating && googleRating ? <span aria-hidden="true">·</span> : null}
        {googleRating && googleCount ? (
          <a
            href={ENTITY_REGISTRY.profiles.google.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold tabular-nums text-[#1f1629] underline-offset-4 hover:underline"
          >
            <GoogleMark />
            Google {googleRating} from {googleCount} reviews
          </a>
        ) : null}
      </p>
    </div>
  );
};

export default HeroTrustBar;
