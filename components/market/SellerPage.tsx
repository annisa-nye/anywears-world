import type { ComponentType, CSSProperties } from "react";
import Image from "next/image";
import type { MarketLink, SellerConfig, SellerTheme } from "@/lib/market/types";
import PaymentCard from "./PaymentCard";

const wordmarks: Record<SellerTheme["wordmark"], string> = {
  sans: "font-sans font-semibold tracking-[-0.085em]",
  serif: "font-serif font-normal tracking-[-0.07em]",
  mono: "font-mono font-medium tracking-[-0.07em]",
};

function SellerLinks({ links }: { links: MarketLink[] }) {
  return (
    <ul aria-label="Online links" className="mt-4 grid grid-cols-2 gap-x-5 border-t border-(--seller-primary)/35">
      {links.map(({ name, href }) => (
        <li key={name} className="border-b border-(--seller-primary)/35">
          <a href={href} className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-medium text-(--seller-primary) hover:underline focus-visible:outline-2">
            {name}
            <span aria-hidden="true">{href.startsWith("https:") ? "↗" : "→"}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function SellerPage({
  seller,
  LinkDirectory = SellerLinks,
  compact = false,
}: {
  seller: SellerConfig;
  LinkDirectory?: ComponentType<{ links: MarketLink[] }>;
  compact?: boolean;
}) {
  const { theme, shopStats } = seller;
  const colors = {
    "--seller-background": theme.background,
    "--seller-primary": theme.primary,
    "--seller-accent": theme.accent,
    "--seller-text": theme.text,
  } as CSSProperties;
  const links: MarketLink[] = [...(seller.links ?? [])];
  if (seller.email) links.push({ name: "Email", href: `mailto:${seller.email}` });

  return (
    <main
      className={`seller-page min-h-dvh bg-(--seller-background) text-(--seller-text) ${compact ? "seller-page--compact" : ""}`}
      style={colors}
    >
      <div className="mx-auto w-full max-w-[32rem]">
        <header className="border-t border-(--seller-primary) pt-3">
          {seller.location && (
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-(--seller-primary)">
              {seller.location}
            </p>
          )}
          <div className="mt-3 flex items-center justify-between gap-2">
            <h1 className={`min-w-0 text-[clamp(3.25rem,16vw,6rem)] leading-[0.95] wrap-break-word text-(--seller-primary) ${wordmarks[theme.wordmark]} ${theme.lowercase ? "lowercase" : ""}`}>
              {seller.name}
            </h1>
            {seller.logo && (
              <Image
                src={seller.logo.src}
                alt={seller.logo.alt}
                width={72}
                height={72}
                className="size-11 shrink-0 object-contain sm:size-16"
              />
            )}
          </div>
          {seller.tagline && <p className="mt-3 text-sm sm:text-base">{seller.tagline}</p>}
          {seller.description && <p className="mt-2 max-w-prose text-sm">{seller.description}</p>}
        </header>

        <div className={compact ? "mt-4.5 sm:mt-8" : "mt-6 sm:mt-8"}>
          <PaymentCard seller={seller} />
        </div>

        {!!shopStats?.entries.length && (
          <a
            href={shopStats.link.href}
            className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-(--seller-primary)/35 py-2 text-sm text-(--seller-primary) hover:underline focus-visible:outline-2"
          >
            <span className="font-medium">{shopStats.link.name} <span aria-hidden="true">↗</span></span>
            <span className="flex flex-wrap gap-x-3">
              {shopStats.entries.map(({ label, value }) => (
                <span key={label}>{value} {label}</span>
              ))}
            </span>
          </a>
        )}

        {links.length > 0 && <LinkDirectory links={links} />}

        {seller.poweredByAnywears && (
          <a
            href="https://anywears.world"
            className="mt-3 inline-flex min-h-11 items-center text-xs text-(--seller-primary) underline underline-offset-4 focus-visible:outline-2"
          >
            Powered by Anywears
          </a>
        )}
      </div>
    </main>
  );
}
