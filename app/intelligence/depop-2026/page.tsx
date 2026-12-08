import type { Metadata } from "next";
import Image from "next/image";
import SiteHeader from "@/components/layout/SiteHeader";
import MonthlyChart from "./MonthlyChart";
import {
  itemCount,
  orders,
  standoutSellers,
  topBrands,
  topCategories,
} from "./snapshot";

const largestCategory = topCategories[0].items;

export const metadata: Metadata = {
  title: "What sold secondhand in 2026? | Anywears Intelligence",
  description: "A year of secondhand fashion told through the sales of one Australian Depop shop.",
};

export default function DepopStory() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-7 sm:pb-24">
        <header className="grid gap-7 border-t border-brand-blue/30 pt-5 md:grid-cols-[1.15fr_0.85fr] md:items-stretch md:gap-12 md:pt-8">
          <div className="flex flex-col justify-center">
            <p className="font-mono text-xs uppercase tracking-widest text-brand-blue">Anywears Intelligence / Depop</p>
            <h1 className="mt-6 max-w-2xl font-serif text-[clamp(3.25rem,8vw,7rem)] leading-[0.92] tracking-tight text-brand-blue">
              What sold secondhand in 2026?
            </h1>
            <p className="mt-6 max-w-sm text-base leading-relaxed sm:text-lg">
              {itemCount} pieces across {orders} orders from one Australian Depop shop, through 7 December.
            </p>
          </div>
          <figure className="aspect-[4/3] overflow-hidden bg-brand-pink md:aspect-auto md:min-h-[24rem]" style={{ position: "relative" }}>
            <Image
              src="/images/archive/preview/01-leather-collection.jpeg"
              alt="A collection of colourful vintage leather bags from the Anywears archive"
              fill
              preload
              sizes="(min-width: 768px) 43vw, 100vw"
              className="object-cover"
            />
          </figure>
        </header>

        <section aria-labelledby="monthly-heading" className="mt-10 text-brand-blue sm:mt-16">
          <div className="grid gap-2 sm:grid-cols-2 sm:items-end sm:gap-8">
            <h2 id="monthly-heading" className="font-serif text-4xl tracking-tight sm:text-5xl">The year in sales</h2>
            <p className="max-w-sm text-sm leading-relaxed sm:justify-self-end">
              June was the shop’s busiest month. Select a month to see how many pieces sold.
            </p>
          </div>
          <MonthlyChart />
        </section>

        <section aria-labelledby="standouts-heading" className="mt-10 grid gap-6 border-y border-brand-blue/30 py-8 sm:mt-16 sm:grid-cols-2 sm:gap-12">
          <div>
            <h2 id="standouts-heading" className="font-serif text-4xl tracking-tight text-brand-blue">Standout sellers</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              Styles I look for when sourcing.
            </p>
          </div>
          <ul className="divide-y divide-brand-blue/25 border-y border-brand-blue/25">
            {standoutSellers.map((seller) => (
              <li key={seller.label} className="flex items-baseline justify-between gap-4 py-3">
                <span className="text-lg text-brand-blue">{seller.label}</span>
                <span className="shrink-0 font-mono text-sm tabular-nums">{seller.items} sold</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="top-brands-heading" className="mt-8 grid gap-6 border-b border-brand-blue/30 pb-8 sm:mt-12 sm:grid-cols-2 sm:gap-12">
          <div>
            <h2 id="top-brands-heading" className="font-serif text-4xl tracking-tight text-brand-blue">Top brands</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              Ranked by pieces sold.
            </p>
          </div>
          <ol aria-label="Named brands by items sold" className="divide-y divide-brand-blue/25 border-y border-brand-blue/25">
            {topBrands.map(({ label, items }) => (
              <li key={label} className="flex items-baseline justify-between gap-4 py-3">
                <span>{label}</span>
                <span className="shrink-0 font-mono text-sm tabular-nums">{items} sold</span>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="categories-heading" className="mt-8 grid gap-6 border-b border-brand-blue/30 pb-8 sm:mt-12 sm:grid-cols-2 sm:gap-12">
          <div>
            <h2 id="categories-heading" className="font-serif text-4xl tracking-tight text-brand-blue">Top categories</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">
              The five biggest Depop categories by pieces sold.
            </p>
          </div>
          <ol aria-label="Depop categories by items sold" className="space-y-4">
            {topCategories.map(({ label, items }) => (
              <li key={label}>
                <div className="mb-1.5 flex justify-between gap-4 text-sm">
                  <span>{label}</span>
                  <span className="font-mono tabular-nums">{items}</span>
                </div>
                <div aria-hidden="true" className="h-2 bg-brand-blue/10">
                  <div className="h-full bg-brand-blue" style={{ width: `${items / largestCategory * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </section>

        <footer className="mt-8 max-w-2xl text-sm leading-relaxed">
          <h2 className="font-medium text-brand-blue">About the data</h2>
          <p className="mt-2">
            Four Anywears Depop exports covering 31 December 2025 through 7 December 2026.
            One overlapping row was removed. Bundles count as one order with multiple pieces,
            and item counts include refunded sales. Standout styles were identified from listing descriptions and can overlap.
            “Archive” is the editorial name for the leather bag selection.
          </p>
        </footer>
      </main>
    </>
  );
}
