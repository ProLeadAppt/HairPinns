import { BOOK_URL, trackBookingClick } from "@/config/bookingConfig";
export default function BookPrompt({ facts, placement }: { facts?: { bookHref?: string }; placement: string }) {
  return (
    <aside aria-label="Book now" className="my-12 flex flex-col gap-4 border-y border-[hsl(var(--hp-ink)/0.16)] py-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-[36ch]">
        <p className="font-heading text-2xl leading-tight text-[hsl(var(--hp-ink))]">Book now</p>
        <p className="mt-2 text-base leading-7 text-[hsl(var(--hp-ink)/0.78)]">Opens the live Fresha diary for Hair Pinns in Bangor.</p>
      </div>
      <a
        href={facts?.bookHref || BOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackBookingClick(placement, window.location.pathname)}
        className="inline-flex min-h-11 shrink-0 items-center justify-center bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(var(--hp-purple))]"
      >
        Book now
      </a>
    </aside>
  );
}
