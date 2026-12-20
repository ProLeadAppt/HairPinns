import { Link } from "react-router-dom";
import { homeFaqs } from "@/data/homeFaqs";

const HomeFaq = () => {
  return (
    <section
      className="border-t border-[hsl(var(--after-hours-plum)/0.18)] bg-[hsl(var(--after-hours-paper))] py-16 sm:py-20"
      aria-labelledby="home-faq-heading"
      data-home-faq=""
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="after-hours-kicker text-[hsl(var(--hp-ink)/0.72)]">Salon and shop questions</p>
        <h2
          id="home-faq-heading"
          className="mt-4 max-w-[16ch] font-heading text-3xl leading-tight text-[hsl(var(--hp-ink))] md:text-4xl"
        >
          Straight answers before you visit or order.
        </h2>
        <div className="mt-8 divide-y divide-[hsl(var(--after-hours-plum)/0.18)] border-y border-[hsl(var(--after-hours-plum)/0.18)]">
          {homeFaqs.map((faq) => (
            <details key={faq.question} className="group py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-sm font-semibold text-[hsl(var(--hp-ink))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--after-hours-copper))]">
                <span>{faq.question}</span>
                <span className="text-[hsl(var(--after-hours-copper))] transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="pb-2 pr-8 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">{faq.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm leading-6 text-[hsl(var(--hp-ink)/0.72)]">
          More answers are on the{" "}
          <Link to="/faq" className="font-semibold underline underline-offset-4 hover:text-[hsl(var(--after-hours-copper))]">
            FAQ page
          </Link>
          .
        </p>
      </div>
    </section>
  );
};

export default HomeFaq;
