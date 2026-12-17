"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import wordmark from "@/public/images/branding/logo.png";
import type { SellerConfig } from "@/lib/market/types";
import { useClipboard } from "./useClipboard";

const action = "inline-flex min-h-12 w-full items-center justify-center bg-brand-blue px-6 py-3 text-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue";
const link = "inline-flex min-h-12 items-center py-2 text-brand-blue underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4";

export default function AnywearsPayment({ payId, seller }: {
  payId: { id: string; recipient: string } | null;
  seller?: SellerConfig;
}) {
  const { copy, status, reset } = useClipboard();
  const [showDiscovery, setShowDiscovery] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (showDiscovery) heading.current?.focus();
  }, [showDiscovery]);

  async function handleCopy() {
    if (payId && await copy(payId.id)) setShowDiscovery(true);
  }
  function returnToDetails() {
    reset();
    setShowDiscovery(false);
    requestAnimationFrame(() => copyButton.current?.focus());
  }
  const links = seller?.links ?? [];
  const depop = links.find(item => item.name.toLowerCase() === "depop")?.href ?? "https://www.depop.com/anywearshop/";
  const colors = seller ? {
    "--color-brand-blue": seller.theme.primary,
    "--color-canvas": seller.theme.background,
    "--color-charcoal": seller.theme.text,
  } as CSSProperties : undefined;

  return (
    <main style={colors} className="compact-payment min-h-svh bg-canvas text-base text-charcoal">
      <div className="mx-auto max-w-md">
        {!showDiscovery && <header className="mb-5 flex min-h-16 items-center justify-between gap-4">
          <Image src={seller?.headingLogo?.image ?? wordmark} alt={seller?.name ?? "Anywears"} className="h-auto max-h-16 w-auto max-w-[140px] object-contain object-left" sizes="140px" loading="eager" />
          <Link href="/" className={`${link} text-sm`}>← Home</Link>
        </header>}
        {showDiscovery ? (
          <section className="market-reveal" aria-labelledby="copy-heading">
            <button type="button" onClick={returnToDetails} className="mb-4 inline-flex min-h-12 items-center border border-brand-blue bg-transparent px-4 py-2 text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-4">← back to PayID</button>
            {!seller && <picture className="mb-4 block">
              <source media="(prefers-reduced-motion: reduce)" srcSet="/images/branding/logo.png" />
              <img src="/images/landing/landing-3.gif" alt="Anywears" className="mx-auto h-[clamp(5rem,16svh,9rem)] w-full object-contain" />
            </picture>}
            <p role="status" className="mb-4 inline-block bg-brand-pink px-3 py-1 text-sm text-brand-blue">PayID copied</p>
            <h1 ref={heading} tabIndex={-1} id="copy-heading" className="text-[clamp(2rem,8vw,2.5rem)] leading-tight tracking-tight text-brand-blue outline-none">Good choice btw.</h1>
            <p className="my-5 leading-relaxed">Complete your transfer in your banking app and show the payment to your seller.</p>
            <Link href="/" className={action}>anywears.world ↗</Link>
            <div className="mt-3 flex flex-col items-start">
              <a href={depop} className={link}>Follow on Depop ↗</a>
            </div>
          </section>
        ) : (
          <section aria-labelledby="payment-heading">
            <h1 id="payment-heading" className="text-[clamp(2rem,8vw,2.5rem)] leading-tight tracking-tight text-brand-blue">found a keeper?</h1>
            {payId ? <>
              <dl className="my-5 space-y-3">
                <div><dt className="text-sm">PayID</dt><dd className="mt-1 select-text break-all text-2xl text-brand-blue">{payId.id}</dd></div>
                <div><dt className="text-sm">Recipient</dt><dd className="mt-1 select-text break-words text-lg text-brand-blue">{payId.recipient}</dd></div>
              </dl>
              <button ref={copyButton} type="button" disabled={status === "copying"} onClick={handleCopy} className={`${action} disabled:opacity-60`}>{status === "copying" ? "Copying…" : "Copy PayID"}</button>
              <p role="status" className={status === "failed" ? "mt-3 text-sm" : "sr-only"}>{status === "failed" && "Couldn’t copy automatically. Touch and hold or select the PayID above to copy it manually."}</p>
              <p className="mt-4 leading-relaxed">Paste into your banking app. Confirm the recipient and enter the agreed amount.</p>
            </> : <p className="my-5">Please ask your seller for payment details.</p>}
          </section>
        )}
        {seller && <nav aria-label={`${seller.name} online`} className="mt-4 flex flex-wrap gap-x-5">
          {links.filter(item => !showDiscovery || item.name.toLowerCase() !== "depop").map(item => <a key={item.href} href={item.href} className={link}>{item.name} ↗</a>)}
          {seller.email && <a href={`mailto:${seller.email}`} className={link}>Email ↗</a>}
        </nav>}
      </div>
    </main>
  );
}
