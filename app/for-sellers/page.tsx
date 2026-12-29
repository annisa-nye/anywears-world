import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import WorldLinks from "@/components/home/WorldLinks";

export const metadata: Metadata = {
  title: "Anywears Studio — Tools for independent sellers",
  description: "Branded market pages, QR signage and digital storefronts for vintage sellers and independent shops. Explore a sample and enquire about a pilot.",
};

const enquiry = (subject: string) => `mailto:desk@anywears.world?subject=${encodeURIComponent(subject)}`;

const offerings = [
  { name: "market page.", summary: "A mobile-friendly page for in-person selling.", features: ["Your branding and a dedicated page link", "Payment instructions and shop links", "A matching printable QR sign"], subject: "Anywears Studio — Market page enquiry" },
  { name: "seller storefront.", summary: "A digital home for a seller beyond the marketplace.", features: ["A branded introduction to your shop", "Featured collections and marketplace links", "Social links and market information"], subject: "Anywears Studio — Seller storefront enquiry" },
];

export default function SellerStudioPage() {
  return (
    <main className="bg-canvas text-charcoal">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-6 py-5 md:px-12">
        <Link href="/" className="text-sm text-brand-blue hover:underline">← anywears.</Link>
        <WorldLinks />
      </header>

      <section className="bg-brand-blue text-brand-pink">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-[1.25fr_.75fr] md:items-center md:px-12 md:py-20">
          <div>
            <p className="text-sm">anywears studio.</p>
            <h1 className="mt-5 max-w-3xl text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">Your stall deserves a digital home.</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed">Thoughtfully designed market pages and digital storefronts for vintage sellers, independent shops and market stallholders.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/for-sellers/demo" className="inline-flex min-h-12 items-center bg-brand-pink px-5 py-3 text-brand-blue hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4">try the interactive checkout ↗</Link>
              <a href={enquiry("Anywears Studio — Pilot enquiry")} className="inline-flex min-h-12 items-center border border-brand-pink px-5 py-3 hover:bg-brand-pink/10 focus-visible:outline-2 focus-visible:outline-offset-4">enquire about a pilot ↗</a>
            </div>
          </div>
          <div className="mx-auto flex aspect-square w-full max-w-[15rem] items-center justify-center rounded-full bg-brand-pink p-8 md:max-w-80 md:p-12">
            <Image src="/images/branding/flower.png" width={1012} height={910} alt="" className="h-auto w-full object-contain" />
          </div>
        </div>
      </section>

      <section id="example" className="mx-auto grid max-w-6xl scroll-mt-6 gap-10 px-6 py-16 md:grid-cols-2 md:items-center md:px-12 md:py-24">
        <div>
          <h2 className="text-4xl leading-tight tracking-tight text-brand-blue md:text-5xl">One scan.<br />Your entire shop.</h2>
          <p className="mt-5 max-w-md leading-relaxed">Give visitors a single place to find payment instructions, follow your brand and shop your collections long after a market ends.</p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-charcoal/75">Built from our own experience selling secondhand fashion at markets. The pilot is a managed setup, not a self-service payment processor.</p>
          <Link href="/for-sellers/demo" className="mt-5 inline-flex min-h-12 items-center bg-brand-blue px-5 py-3 text-white hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue">try the Anywears demo ↗</Link>
        </div>
        <div className="mx-auto w-full max-w-[340px]">
          <div className="rounded-[2rem] border-[6px] border-brand-blue bg-white p-4 shadow-xl">
            <p className="mb-4 text-center text-xs text-charcoal/70">Illustrative seller page · not a real shop</p>
            <div className="bg-brand-pink px-5 py-8 text-center text-brand-blue">
              <p className="text-3xl tracking-tight">sample vintage.</p>
              <p className="mt-2 text-sm">selected secondhand pieces</p>
            </div>
            <div className="relative mt-4 aspect-[4/3]">
              <Image src="/images/archive/preview/01-leather-collection.jpeg" alt="Example collection of vintage leather bags from the Anywears archive" fill sizes="320px" className="object-contain" />
            </div>
            <details className="mt-4 border border-brand-blue">
              <summary className="cursor-pointer bg-brand-blue p-3 text-center text-white focus-visible:outline-2 focus-visible:outline-offset-2">payment instructions</summary>
              <p className="p-3 text-sm leading-relaxed">On a live page, the seller provides verified payment details. Customers pay in their own banking app and the seller confirms receipt. This demo cannot accept payment.</p>
            </details>
            <p className="mt-2 border border-brand-blue/30 p-3 text-center text-sm text-brand-blue">shop online · example link</p>
            <p className="mt-2 border border-brand-blue/30 p-3 text-center text-sm text-brand-blue">follow our shop · example link</p>
          </div>
          <p className="mt-4 text-center text-xs text-charcoal/70">Sample only. Your page would use your own identity and verified links.</p>
        </div>
      </section>

      <section className="border-y border-brand-blue/15 bg-white/50">
        <div className="mx-auto max-w-6xl px-6 py-14 md:px-12 md:py-20">
          <h2 className="text-4xl tracking-tight text-brand-blue">Made for independent sellers.</h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {offerings.map((offering) => (
              <article key={offering.name} className="flex flex-col items-start border-t border-brand-blue pt-5">
                <h3 className="text-3xl tracking-tight text-brand-blue">{offering.name}</h3>
                <p className="mt-3 leading-relaxed">{offering.summary}</p>
                <ul className="my-5 list-disc space-y-2 pl-5 text-sm leading-relaxed">
                  {offering.features.map(feature => <li key={feature}>{feature}</li>)}
                </ul>
                <a href={enquiry(offering.subject)} className="mt-auto inline-flex min-h-11 items-center border-b border-brand-blue py-2 text-brand-blue hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4">request a pilot quote ↗</a>
              </article>
            ))}
          </div>
          <p className="mt-9 text-sm text-charcoal/75">Pilot availability and pricing are confirmed individually, including hosting and any ongoing updates.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-2 md:px-12 md:py-20">
        <div>
          <h2 className="text-3xl tracking-tight text-brand-blue">What we’re building next.</h2>
          <p className="mt-4 leading-relaxed">Listing assistance, inventory workflows and seller analytics are being developed using our own resale business. They are not yet available as public self-service products.</p>
          <Link href="/intelligence" className="mt-5 inline-flex min-h-11 items-center border-b border-brand-blue text-brand-blue hover:opacity-70">explore our resale research ↗</Link>
        </div>
        <div className="space-y-4 border-l-2 border-brand-pink pl-5">
          <h2 className="text-3xl tracking-tight text-brand-blue">A few questions.</h2>
          <details className="border-b border-charcoal/20 pb-3">
            <summary className="cursor-pointer font-medium">Do I need a Shopify store?</summary>
            <p className="mt-2 text-sm leading-relaxed">No. Your page can connect to existing marketplace shops and social accounts.</p>
          </details>
          <details className="border-b border-charcoal/20 pb-3">
            <summary className="cursor-pointer font-medium">Does the page process payments?</summary>
            <p className="mt-2 text-sm leading-relaxed">No. The page presents your verified payment instructions. You are responsible for checking that payment has arrived.</p>
          </details>
          <details className="border-b border-charcoal/20 pb-3">
            <summary className="cursor-pointer font-medium">How do updates work?</summary>
            <p className="mt-2 text-sm leading-relaxed">The pilot is managed by Anywears Studio. We agree on the page, hosting and update scope before starting.</p>
          </details>
        </div>
      </section>
      <footer className="bg-brand-pink px-6 py-12 text-brand-blue md:py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-4xl tracking-tight">Let’s make selling simpler.</h2>
            <p className="mt-3 max-w-md">Tell us about your shop, the markets you attend and what you’d like to improve.</p>
          </div>
          <a href={enquiry("Anywears Studio — Pilot enquiry")} className="inline-flex min-h-12 shrink-0 items-center bg-brand-blue px-6 py-3 text-white focus-visible:outline-2 focus-visible:outline-offset-4">desk@anywears.world ↗</a>
        </div>
      </footer>
    </main>
  );
}
