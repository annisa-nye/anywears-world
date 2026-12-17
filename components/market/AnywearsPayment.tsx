"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import wordmark from "@/public/images/branding/logo.png";
import flower from "@/public/images/branding/flower.png";
import { useClipboard } from "./useClipboard";

const action = "inline-flex min-h-12 items-center justify-center bg-brand-blue px-6 py-3 text-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue";
const link = "inline-flex min-h-11 items-center py-2 text-brand-blue underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4";

export default function AnywearsPayment({ payId }: { payId: { id: string; recipient: string } | null }) {
  const { copy, status } = useClipboard();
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
    setShowDiscovery(false);
    requestAnimationFrame(() => copyButton.current?.focus());
  }

  return (
    <main className="min-h-dvh bg-canvas px-6 py-8 text-charcoal md:px-12 md:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="mb-12 flex items-center justify-between gap-8">
          <Image src={wordmark} alt="Anywears" className="h-auto w-52 max-w-[70%] md:w-72" sizes="(max-width: 767px) 208px, 288px" loading="eager" />
          <Image src={flower} alt="" className="h-auto w-12 md:w-16" sizes="64px" />
        </header>
        {showDiscovery ? (
          <section className="market-reveal" aria-labelledby="copy-heading">
            <p role="status" className="mb-6 inline-block bg-brand-pink px-3 py-1 text-sm text-brand-blue">PayID copied</p>
            <h1 ref={heading} tabIndex={-1} id="copy-heading" className="text-5xl leading-tight tracking-tight text-brand-blue outline-none md:text-7xl">Good choice btw.</h1>
            <p className="mt-6 max-w-lg leading-relaxed">Copying your PayID hasn’t completed your payment. Finish the transfer in your banking app, confirm the recipient and enter the agreed amount. Show your completed payment to the seller.</p>
            <div className="my-10 text-xl leading-relaxed">
              <p>An independent fashion archive.</p>
              <p className="text-brand-blue">Sourced from anywhere.</p>
              <p className="text-brand-blue">With love.</p>
            </div>
            <div className="flex flex-col items-start gap-3">
              <Link href="/" className={action}>Explore Anywears World</Link>
              <a href="https://www.depop.com/anywearshop/" className={link}>Follow @anywearshop on Depop</a>
              <Link href="/intelligence" className={link}>Fashion insights :~)</Link>
              <button type="button" onClick={returnToDetails} className={`${link} mt-4 text-sm`}>Return to payment details</button>
            </div>
          </section>
        ) : (
          <section aria-labelledby="payment-heading">
            <p className="mb-3 text-sm text-brand-blue">in person.</p>
            <h1 id="payment-heading" className="text-4xl tracking-tight text-brand-blue md:text-6xl">found a keeper?</h1>
            {payId ? <>
              <dl className="my-8 space-y-5">
                <div><dt className="text-sm">PayID</dt><dd className="mt-1 select-text break-all text-3xl text-brand-blue md:text-4xl">{payId.id}</dd></div>
                <div><dt className="text-sm">Registered recipient name</dt><dd className="mt-1 select-text break-words text-xl text-brand-blue">{payId.recipient}</dd></div>
              </dl>
              <button ref={copyButton} type="button" disabled={status === "copying"} onClick={handleCopy} className={`${action} w-full disabled:opacity-60`}>{status === "copying" ? "Copying…" : "Copy PayID"}</button>
              <p role="status" className="mt-3 text-sm">{status === "failed" && "Couldn’t copy automatically. Touch and hold or select the PayID above to copy it manually."}</p>
              <p className="mt-6 max-w-lg leading-relaxed">Paste the PayID into your banking app, confirm the recipient and enter the agreed amount.</p>
              <p className="mt-3 leading-relaxed">Show your completed payment to the seller.</p>
            </> : <p className="my-8">Please ask your seller for payment details.</p>}
            <Link href="/" className={`${link} mt-10 text-lg`}>Back to Anywears World ↗</Link>
          </section>
        )}
      </div>
    </main>
  );
}
