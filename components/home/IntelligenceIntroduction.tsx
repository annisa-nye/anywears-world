import Link from "next/link";

const tools = [
  {
    number: "01",
    title: "Fashion Radar",
    promise: "Notice which styles people are starting to look for.",
    detail: "Explore selected search signals, with clear context about the strength and limits of each sample.",
  },
  {
    number: "02",
    title: "Deal Finder",
    promise: "Make a more informed decision before you buy.",
    detail: "Compare real listings and prices to identify pieces worth researching further.",
  },
  {
    number: "03",
    title: "Retrospective",
    promise: "Learn from what actually sold.",
    detail: "Review past inventory and sales patterns to inform your next sourcing decision.",
  },
];

export default function IntelligenceIntroduction() {
  return (
    <section id="intelligence-story" aria-labelledby="intelligence-story-heading" className="bg-canvas text-charcoal">
      <div className="mx-auto max-w-[1200px] px-6 py-20 sm:px-10 md:py-28">
        <div className="flex items-center justify-between gap-4 border-b border-brand-blue/25 pb-4 text-[11px] uppercase tracking-[0.15em] text-brand-blue">
          <span>Anywears / Intelligence</span><span>Research in progress · 001</span>
        </div>
        <div className="grid gap-10 py-12 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] md:items-end md:gap-20">
          <div>
            <p className="mb-5 text-xs uppercase tracking-[0.16em] text-brand-blue">For independent fashion resellers</p>
            <h2 id="intelligence-story-heading" className="max-w-[16ch] text-[clamp(2.75rem,6vw,5.5rem)] font-medium leading-[1.05] tracking-[-0.055em] text-brand-blue">
              Good taste is instinct. Better sourcing is informed.
            </h2>
          </div>
          <div className="space-y-5">
            <p className="text-base leading-relaxed md:text-lg">
              Running a vintage business taught me that finding something beautiful is only part of the work.
              Knowing what people want, what a piece might be worth and when to buy takes research.
            </p>
            <p className="text-base leading-relaxed">
              I started building practical tools to make those decisions easier to investigate. These are evolving experiments, not guarantees about trends or resale value.
            </p>
            <Link href="/intelligence" className="inline-flex min-h-11 items-center border-b border-brand-blue pb-1 text-sm text-brand-blue hover:opacity-70 focus-visible:outline-2 focus-visible:outline-brand-blue">
              Explore Anywears Intelligence ↗
            </Link>
          </div>
        </div>
        <div className="grid border-t border-brand-blue/25 md:grid-cols-3">
          {tools.map((tool, index) => (
            <div key={tool.number} className={`border-b border-brand-blue/20 py-7 md:pr-8 ${index < 2 ? "md:border-r md:border-b-0 md:mr-8" : "md:border-b-0"}`}>
              <p className="text-xs uppercase tracking-[0.16em] text-brand-blue">{tool.number} / Research tool</p>
              <h3 className="mt-4 text-2xl tracking-tight text-brand-blue">{tool.title}</h3>
              <p className="mt-3 text-base font-medium leading-snug">{tool.promise}</p>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{tool.detail}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-[70ch] text-xs leading-relaxed text-charcoal/65">
          Anywears Intelligence is experimental. Listing prices are not confirmed sale prices, trend signals depend on sample coverage, and all findings require human judgement.
        </p>
      </div>
    </section>
  );
}
