const TRUST_ITEMS = [
  "Salon-picked by Jena",
  "Free shipping over $150",
  "14-day unopened returns",
  "Packed in Bangor, NSW",
] as const;

const HeroSocialProofBar = () => {
  return (
    <div className="border-y border-[hsl(var(--hp-lilac))] bg-[#fbf8fc]">
      <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2 px-4 py-4 text-center text-sm leading-6 text-[#1f1629] sm:gap-x-4 sm:px-6 lg:justify-between lg:px-8">
        {TRUST_ITEMS.map((item, index) => (
          <li key={item} className="inline-flex items-center gap-3">
            {index > 0 ? <span className="hidden text-[hsl(var(--hp-purple))] lg:inline" aria-hidden="true">·</span> : null}
            <span className="font-medium">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HeroSocialProofBar;
