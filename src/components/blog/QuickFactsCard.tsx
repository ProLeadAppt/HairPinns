import { trackBookingClick } from "@/config/bookingConfig";
import type { QuickFacts } from "@/data/serviceFacts";

export default function QuickFactsCard({ facts }: { facts: QuickFacts }) {
  return (
    <aside className="border border-[hsl(var(--hp-ink)/0.16)] bg-[hsl(var(--hp-lavender))] p-5 text-[hsl(var(--hp-ink))]" aria-label={facts.title}>
      <p className="text-[0.8125rem] font-medium tracking-[0.02em] text-[hsl(var(--hp-purple))]">{facts.title}</p>
      <dl className="mt-4 space-y-3">
        {facts.rows.map((row) => (
          <div key={row.label}>
            <dt className="text-[0.8125rem] font-medium text-[hsl(var(--hp-ink)/0.62)]">{row.label}</dt>
            <dd className="mt-1 text-base leading-6 tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      <a
        href={facts.bookHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackBookingClick("blog_quick_facts", window.location.pathname)}
        className="mt-5 inline-flex min-h-11 w-full items-center justify-center bg-[hsl(var(--hp-purple))] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[hsl(var(--brand-600))]"
      >
        Book with Jena
      </a>
      <a href={facts.messageHref} className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline underline-offset-4">
        Message Jena
      </a>
    </aside>
  );
}
