import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { shops } from "@/lib/shop-links";
import WorldLinks from "@/components/home/WorldLinks";

export const metadata: Metadata = {
  title: "Anywears Archive — Selected objects",
  description: "Explore the Anywears visual archive and shop current secondhand pieces on Depop and Vinted.",
};

const collection = [
  { src: "/images/archive/preview/01-leather-collection.jpeg", title: "Leather collection", alt: "A collection of colourful vintage leather bags" },
  { src: "/images/archive/preview/02-turquoise-pleats.jpeg", title: "Turquoise pleats", alt: "Turquoise pleated asymmetric top displayed on a wooden hanger" },
  { src: "/images/archive/preview/03-plaid-skirt.jpeg", title: "Plaid study", alt: "Olive and navy plaid pleated skirt styled outdoors" },
  { src: "/images/archive/preview/04-burgundy-boots.jpeg", title: "Burgundy leather", alt: "Burgundy pointed-toe knee-high leather boots" },
];

export default function ArchivePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8 md:px-12 md:py-12">
      <header className="flex flex-wrap items-center justify-between gap-5 border-b border-brand-blue/20 pb-6">
        <Link href="/" className="text-brand-blue hover:opacity-70">← anywears.</Link>
        <WorldLinks />
      </header>
      <div className="grid gap-8 py-12 md:grid-cols-[1.2fr_1fr] md:items-end md:py-20">
        <div>
          <h1 className="text-5xl leading-none tracking-tight text-brand-blue sm:text-7xl">the archive.</h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed">An ongoing visual collection of things found, worn and passed along.</p>
        </div>
        <div className="border-t border-brand-blue pt-4">
          <p className="text-sm leading-relaxed">Find current pieces in our marketplace shops. The archive is for inspiration; pictured pieces may no longer be available.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {shops.map((shop) => (
              <a key={shop.name} href={shop.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center bg-brand-blue px-5 py-3 text-canvas hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue">shop {shop.name} ↗</a>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:gap-x-12 md:gap-y-16">
        {collection.map((item, i) => (
          <figure key={item.src} className={i % 2 ? "md:mt-16" : ""}>
            <div className="relative aspect-[4/5] bg-white/30">
              <Image src={item.src} alt={item.alt} fill sizes="(max-width: 767px) 44vw, 45vw" className="object-contain" />
            </div>
            <figcaption className="mt-3 text-sm text-brand-blue">{item.title}</figcaption>
          </figure>
        ))}
      </div>
      <footer className="mt-16 border-t border-brand-blue/20 py-6">
        <Link href="/" className="text-brand-blue hover:underline">back to anywears world ↗</Link>
      </footer>
    </main>
  );
}
