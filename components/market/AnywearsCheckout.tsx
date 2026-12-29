"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import flower from "@/public/images/branding/flower.png";
import { useClipboard } from "./useClipboard";

export default function AnywearsCheckout({ payId, depopRating, demo = false }: {
  payId: { id: string; recipient: string } | null;
  depopRating: number;
  demo?: boolean;
}) {
  const { copy, status, reset } = useClipboard();
  const [copied, setCopied] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (copied) title.current?.focus({ preventScroll: true }); }, [copied]);

  async function copyPayId() {
    if (payId && await copy(payId.id)) setCopied(true);
  }
  function back() {
    reset();
    setCopied(false);
    requestAnimationFrame(() => copyButton.current?.focus({ preventScroll: true }));
  }
  const rows = [
    { label: "anywears.world", detail: "explore the archive", href: "https://www.anywears.world/" },
    { label: "depop", detail: `${"★".repeat(depopRating)} · @anywearshop`, href: "https://www.depop.com/anywearshop/" },
    { label: "email", detail: "desk@anywears.world", href: "mailto:desk@anywears.world" },
  ];

  return (
    <main className={`anywears-checkout text-base ${copied ? "bg-brand-blue text-white" : "bg-canvas text-brand-blue"}`}>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        {copied ? <section className="market-reveal anywears-card flex flex-1 flex-col" aria-labelledby="copied-title">
          <button type="button" onClick={back} className="inline-flex min-h-12 self-start items-center py-2 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-pink">← back to PayID</button>
          <picture className="anywears-card-hero">
            <source media="(prefers-reduced-motion: reduce)" srcSet="/images/branding/logo.png" />
            <img src="/images/landing/landing-3.gif" alt="Anywears" className="anywears-card-logo" />
          </picture>
          <div>
            <p role="status" className="mb-3 inline-block bg-brand-pink px-3 py-1 text-xs text-brand-blue">{demo ? "Demo PayID copied" : "PayID copied"}</p>
            <h1 ref={title} tabIndex={-1} id="copied-title" className="text-[clamp(2rem,8vw,2.5rem)] leading-tight tracking-tight outline-none">good choice btw.</h1>
            <p className="mt-3 leading-snug">{demo ? "This is a checkout preview. No payment is required." : "Complete your transfer in your banking app and show your seller."}</p>
          </div>
          <nav aria-label="Anywears links" className="anywears-card-contacts">
            {rows.map(row => <a key={row.label} href={row.href} className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-t border-white/25 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-pink">
              <span><span className="block text-base">{row.label}</span><span className="block break-words text-sm text-brand-pink">{row.detail}</span></span>
              <span aria-hidden="true" className="text-lg text-brand-pink">↗</span>
            </a>)}
          </nav>
        </section> : <>
          <header className="mb-8 flex min-h-12 items-center justify-between gap-4">
            <Image src={flower} alt="Anywears" className="h-auto w-11" sizes="44px" loading="eager" />
            <Link href="/" className="inline-flex min-h-12 items-center text-sm focus-visible:outline-2 focus-visible:outline-offset-4">← home</Link>
          </header>
          <section aria-labelledby="payment-title">
            <h1 id="payment-title" className="text-[clamp(2rem,8vw,2.5rem)] leading-tight tracking-tight">make it yours.</h1>
            {payId ? <>
              <dl className="my-6 space-y-4">
                <div><dt className="text-sm">{demo ? "Example PayID" : "PayID"}</dt><dd className="mt-1 select-text break-all text-[clamp(1.5rem,7vw,2rem)]">{payId.id}</dd></div>
                <div><dt className="text-sm">Recipient</dt><dd className="mt-1 select-text break-words text-lg">{payId.recipient}</dd></div>
              </dl>
              <button ref={copyButton} type="button" disabled={status === "copying"} onClick={copyPayId} className="flex min-h-12 w-full items-center justify-center bg-brand-blue px-6 py-3 text-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue disabled:opacity-60">{status === "copying" ? "Copying…" : "Copy PayID"}</button>
              <p role="status" className={status === "failed" ? "mt-3 text-sm" : "sr-only"}>{status === "failed" && "Couldn’t copy automatically. Touch and hold or select the PayID above to copy it manually."}</p>
              <p className="mt-4 leading-relaxed">{demo ? "Demo only. Try copying the example PayID to preview the checkout experience. No payment is required." : "Paste into your banking app. Confirm the recipient and enter the agreed amount."}</p>
            </> : <p className="mt-6">Please ask your seller for payment details.</p>}
          </section>
        </>}
      </div>
    </main>
  );
}
