"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { useClipboard } from "./useClipboard";
import CheckoutThankYou from "./CheckoutThankYou";
import s from "./checkout.module.css";

export default function MarketCheckout({ payId, depop }: { payId: { id: string; recipient: string } | null; depop: string }) {
  const { copy, status } = useClipboard();
  const [open, setOpen] = useState(false);
  const [available, setAvailable] = useState(false);
  const shown = useRef(false);
  const returnFocus = useRef<HTMLElement | null>(null);
  function close() { setOpen(false); requestAnimationFrame(() => returnFocus.current?.focus()); }
  async function copyPayId() {
    returnFocus.current = document.activeElement as HTMLElement;
    if (!payId || !await copy(payId.id)) return;
    setAvailable(true);
    let alreadyShown = shown.current;
    try { alreadyShown ||= sessionStorage.getItem("anywears-checkout-thanks") === "shown"; sessionStorage.setItem("anywears-checkout-thanks", "shown"); } catch { /* In-memory fallback for restricted storage. */ }
    shown.current = true;
    if (!alreadyShown) setOpen(true);
  }
  return <main className={s.checkout}>
    <Link className={s.wordmark} href="/">ANYWEARS.WORLD</Link>
    <div className={s.layout}><div><p className={s.eyebrow}>MARKET CHECKOUT / PAYID</p><h1>PAY</h1><p className={s.lead}>A good find.<br />Make it yours.</p></div>
    <section className={s.payment} aria-label="Payment details">{payId ? <><p className={s.label}>PayID · phone number</p><p className={s.number}>{payId.id}</p><p className={s.recipient}>Registered recipient<br /><strong>{payId.recipient}</strong></p><button className={s.copy} disabled={status === "copying"} onClick={copyPayId}>{status === "copying" ? "Copying…" : "Copy PayID"}</button><p role="status" className={s.status}>{status === "copied" ? "PayID copied. Continue in your banking app." : status === "failed" ? "Couldn’t copy automatically. Select the phone number above and copy it manually." : ""}</p></> : <p>Please ask your seller for payment details.</p>}
    <ol><li>Copy the PayID phone number.</li><li>Open your banking app, choose PayID and paste the number.</li><li>Enter the agreed total and confirm the recipient name before sending.</li><li>Ask your seller to verify receipt.</li></ol>
    {available && <button className={s.reopen} onClick={e => { returnFocus.current = e.currentTarget; setOpen(true); }}>Discover Anywears</button>}</section></div>
    <Link className={s.home} href="/">Back to<br />Anywears World <span aria-hidden="true">↗</span></Link>
    <CheckoutThankYou open={open} onClose={close} depop={depop} />
  </main>;
}
