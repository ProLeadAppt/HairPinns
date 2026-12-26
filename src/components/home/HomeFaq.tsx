import { Link } from "react-router-dom";
import { homeFaqs } from "@/data/homeFaqs";

const HomeFaq = () => {
  return (
    <section
      className="bg-white py-14 sm:py-16 lg:py-20"
      aria-labelledby="home-faq-heading"
      data-home-faq=""
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h2
          id="home-faq-heading"
          className="font-heading text-[clamp(2rem,5vw,3.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#1f1629]"
        >
          Straight answers before you visit or order
        </h2>
        <div className="mt-8 divide-y divide-[hsl(var(--hp-lilac))] border-y border-[hsl(var(--hp-lilac))]">
          {homeFaqs.map((faq) => (
            <details key={faq.question} className="group py-4">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold text-[#1f1629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--hp-purple))]">
                <span>{faq.question}</span>
                <span className="text-[hsl(var(--hp-purple))] transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="pb-2 pr-8 text-base leading-[1.55] text-[#1f1629]/80">{faq.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm leading-6 text-[#1f1629]/75">
          More answers are on the{" "}
          <Link to="/faq" className="font-semibold underline underline-offset-4">
            FAQ page
          </Link>
          . Contact Jena from{" "}
          <Link to="/about" className="font-semibold underline underline-offset-4">
            About Jena
          </Link>{" "}
          or the{" "}
          <Link to="/contact" className="font-semibold underline underline-offset-4">
            contact page
          </Link>
          .
        </p>
      </div>
    </section>
  );
};

export default HomeFaq;
