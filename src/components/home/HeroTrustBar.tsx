import { getPublishableProofById } from "@/config/proofRegistry";

const REVIEWER_MARKS = [
  { initials: "AL", tone: "bg-[hsl(var(--hp-lilac))] text-[hsl(var(--hp-ink))]" },
  { initials: "JM", tone: "bg-[hsl(var(--hp-purple))] text-white" },
  { initials: "SK", tone: "bg-[hsl(var(--hp-lavender))] text-[hsl(var(--hp-purple))]" },
  { initials: "RT", tone: "bg-[hsl(var(--hp-ink))] text-[hsl(var(--hp-lavender))]" },
] as const;

const GoogleMark = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    className="h-3.5 w-3.5 shrink-0"
  >
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1C3.4 21.3 7.4 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.4 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.6.4-2.4V6.5H1.4C.5 8.2 0 10 0 12s.5 3.8 1.4 5.5l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.4 2.7 1.4 6.5l4 3.1C6.3 6.8 8.9 4.8 12 4.8z"
    />
  </svg>
);

const formatCount = (count: number) => count.toLocaleString("en-AU");

const HeroTrustBar = () => {
  const fresha = getPublishableProofById("fresha-venue-rating");
  const google = getPublishableProofById("google-venue-rating");
  const freshaRating = typeof fresha?.value?.rating === "number" ? fresha.value.rating : null;
  const freshaCount = typeof fresha?.value?.reviewCount === "number" ? fresha.value.reviewCount : null;
  const googleRating = typeof google?.value?.rating === "number" ? google.value.rating : null;
  const googleCount = typeof google?.value?.reviewCount === "number" ? google.value.reviewCount : null;

  if (freshaRating === null || freshaCount === null) return null;

  return (
    <div
      className="mb-4 flex max-w-full items-center gap-2.5 rounded-[1.15rem] border border-[hsl(var(--hp-lilac))] bg-white/90 px-2.5 py-1.5 sm:mb-5 sm:gap-3 sm:px-3 sm:py-2"
      aria-label="Salon review ratings from Fresha and Google"
    >
      <div className="flex shrink-0 items-center" aria-hidden="true">
        {REVIEWER_MARKS.map((mark, index) => (
          <span
            key={mark.initials}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[0.58rem] font-semibold sm:h-8 sm:w-8 sm:text-[0.62rem] ${mark.tone}`}
            style={{ marginLeft: index === 0 ? 0 : -8, zIndex: REVIEWER_MARKS.length - index }}
          >
            {mark.initials}
          </span>
        ))}
      </div>

      <div className="min-w-0 text-[0.68rem] leading-4 text-[hsl(var(--hp-ink))] sm:text-[0.75rem]">
        <p className="m-0">
          <span className="font-semibold">Fresha {freshaRating.toFixed(1)}</span>
          <span className="text-[hsl(var(--hp-ink)/0.72)]"> from {formatCount(freshaCount)} reviews</span>
        </p>
        {googleRating !== null && googleCount !== null ? (
          <p className="m-0 mt-0.5 inline-flex items-center gap-1">
            <GoogleMark />
            <span className="font-semibold">Google {googleRating.toFixed(1)}</span>
            <span className="text-[hsl(var(--hp-ink)/0.72)]">from {formatCount(googleCount)} reviews</span>
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default HeroTrustBar;
