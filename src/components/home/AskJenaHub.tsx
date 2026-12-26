import { Link } from "react-router-dom";
import { homeAskJenaGuides } from "@/data/homeAskJena";

const AskJenaHub = () => {
  return (
    <section className="bg-[#fbf8fc] py-14 sm:py-16 lg:py-20" aria-labelledby="ask-jena-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2
          id="ask-jena-title"
          className="font-heading text-[clamp(2rem,5vw,3.4rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#1f1629]"
        >
          Ask Jena
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-[1.55] text-[#1f1629]/80">
          Direct answers to the hair questions clients ask Google, then the full guides.
        </p>
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {homeAskJenaGuides.map((guide) => (
            <article key={guide.slug} className="rounded-[1.25rem] bg-white p-6">
              <h3 className="font-heading text-xl font-semibold leading-tight text-[#1f1629]">{guide.question}</h3>
              <p className="mt-3 text-base leading-[1.55] text-[#1f1629]/80">{guide.answer}</p>
              <Link
                to={`/blog/${guide.slug}`}
                className="mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-[hsl(var(--hp-purple))] underline-offset-4 hover:underline"
              >
                Read the guide
              </Link>
            </article>
          ))}
        </div>
        <Link
          to="/blog/"
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[hsl(var(--hp-purple))] px-6 text-sm font-semibold text-white hover:bg-[hsl(var(--brand-600))]"
        >
          Read all hair advice
        </Link>
      </div>
    </section>
  );
};

export default AskJenaHub;
