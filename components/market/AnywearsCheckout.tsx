"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import flower from "@/public/images/branding/flower.png";
import { shops } from "@/lib/shop-links";
import { useClipboard } from "./useClipboard";
import s from "./AnywearsCheckout.module.css";

type Payment = { id: string; recipient: string };

export default function AnywearsCheckout({
  payId,
  depopRating,
  demo = false,
  backHref = "/",
}: {
  payId: Payment | null;
  depopRating: number;
  demo?: boolean;
  backHref?: string;
}) {
  const { copy, status, reset } = useClipboard();
  const [copied, setCopied] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (copied) title.current?.focus({ preventScroll: true });
  }, [copied]);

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
    ...shops.map((shop) => ({
      label: shop.name,
      detail: shop.name === "depop" && depopRating > 0
        ? `${"★".repeat(Math.min(5, depopRating))} · ${shop.username}`
        : shop.username,
      href: shop.href,
    })),
    { label: "instagram", detail: "@anywears.shop", href: "https://www.instagram.com/anywears.shop/" },
    { label: "email", detail: "desk@anywears.world", href: "mailto:desk@anywears.world" },
  ];

  return (
    <main className={`${s.checkout} ${copied ? s.copied : ""}`} data-checkout-demo={demo ? "true" : "false"}>
      <div className={s.shell}>
        <header className={s.header}>
          {copied ? (
            <button type="button" onClick={back} className={s.back}>← back to PayID</button>
          ) : (
            <Link href={backHref} className={s.brand}>
              <Image src={flower} alt="Anywears" width={44} height={40} sizes="44px" priority />
              <span className={s.visuallyHidden}>{backHref === "/" ? "Home" : "Back to Studio"}</span>
            </Link>
          )}
          {demo && <span className={s.demoLabel}>demo · no payment</span>}
          {!copied && <Link href={backHref} className={s.back}>← {backHref === "/" ? "home" : "studio"}</Link>}
        </header>

        {copied ? (
          <section className={s.reveal} aria-labelledby="copied-title">
            <div className={s.afterIntro}>
              <div className={s.seal} aria-hidden="true">
                <Image src={flower} alt="" width={148} height={134} sizes="148px" />
              </div>
              <p role="status" className={s.status}><span aria-hidden="true" className={s.check}>✓</span>{demo ? "Demo PayID copied" : "PayID copied"}</p>
              <h1 ref={title} id="copied-title" tabIndex={-1} className={s.headline}>good choice<br className={s.desktopBreak} /> btw.</h1>
              <p className={s.intro}>{demo ? "That’s the experience. No payment has been made or requested." : "Complete your transfer in your banking app and show your seller. Copying does not confirm a payment."}</p>
            </div>
            <nav aria-label="Anywears links" className={s.directory}>
              {rows.map((row, index) => (
                <a key={row.label} href={row.href} className={s.directoryRow} style={{ "--row": index } as React.CSSProperties}>
                  <span><span className={s.rowLabel}>{row.label}</span><span className={s.rowDetail}>{row.detail}</span></span>
                  <span className={s.rowArrow} aria-hidden="true" />
                </a>
              ))}
              {demo && <Link href="/for-sellers" className={s.studioLink}>want a page for your shop? explore studio <span className={s.rowArrow} aria-hidden="true" /></Link>}
            </nav>
          </section>
        ) : (
          <section className={s.payment} aria-labelledby="payment-title">
            <div className={s.paymentIntro}>
              <h1 id="payment-title" className={s.headline}>make it<br className={s.desktopBreak} /> yours.</h1>
              <p className={s.intro}>{demo ? "A little preview of the Anywears market experience. Try copying the sample PayID." : "A little piece of Anywears to take home."}</p>
              <div className={s.orbit} aria-hidden="true">
                <span className={s.orbitRing} />
                <span className={s.orbitDot} />
                <Image src={flower} alt="" width={160} height={144} sizes="160px" className={s.orbitFlower} />
              </div>
            </div>

            <div className={s.paymentPanel}>
              {payId ? (
                <>
                  <div className={s.panelHeader}>
                    <span>PayID</span>
                    <span className={s.panelMethod}>{demo ? "example" : "bank transfer"}</span>
                  </div>
                  <dl className={s.details}>
                    <div>
                      <dt>{demo ? "Sample PayID" : "PayID"}</dt>
                      <dd className={s.payId}>{payId.id}</dd>
                    </div>
                    <div>
                      <dt>Recipient</dt>
                      <dd className={s.recipient}>{payId.recipient}</dd>
                    </div>
                  </dl>
                  <button ref={copyButton} type="button" disabled={status === "copying"} onClick={copyPayId} className={s.copyButton}>
                    <span>{status === "copying" ? "Copying…" : demo ? "Copy demo PayID" : "Copy PayID"}</span>
                    <span className={s.copyIcon} aria-hidden="true" />
                  </button>
                  <p role="status" className={status === "failed" ? s.copyError : s.visuallyHidden}>
                    {status === "failed" && "Couldn’t copy automatically. Touch and hold or select the PayID above to copy it manually."}
                  </p>
                  <p className={s.instructions}>{demo ? "This is a fictional address reserved for demonstrations. Do not enter it into a banking app." : "Paste into your banking app, confirm the recipient and enter the agreed amount."}</p>
                </>
              ) : (
                <div className={s.unavailable}>
                  <h2>Payment details unavailable.</h2>
                  <p>Please ask your seller for verified payment details.</p>
                  <Link href="/for-sellers/demo" className={s.studioLink}>see the checkout demo <span className={s.rowArrow} aria-hidden="true" /></Link>
                </div>
              )}
            </div>
          </section>
        )}
        <footer className={s.footer}>
          <span>anywears.</span>
          <span>{demo ? "interactive studio preview" : "independent secondhand fashion"}</span>
        </footer>
      </div>
    </main>
  );
}
