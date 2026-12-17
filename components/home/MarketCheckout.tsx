import Link from "next/link";

export default function MarketCheckout() {
  return (
    <section id="market-checkout" aria-labelledby="market-heading" className="shrink-0 scroll-mt-0 bg-canvas text-brand-blue">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 pb-4 pt-16 md:flex-row md:items-center md:justify-between md:px-12 md:pb-4 md:pt-16">
        <div>
          <h2 id="market-heading" className="text-sm">in person.</h2>
          <p className="mt-3 text-3xl tracking-tight md:text-4xl">found a keeper?</p>
        </div>
        <Link href="/pay" className="inline-flex min-h-12 items-center justify-center bg-brand-blue px-10 py-3 text-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue">Checkout ↗</Link>
      </div>
    </section>
  );
}
