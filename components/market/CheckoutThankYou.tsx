"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import Image from "next/image";
import s from "./checkout.module.css";

export default function CheckoutThankYou({ open, onClose, depop }: { open: boolean; onClose: () => void; depop: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (open && node && !node.open) {
      const previous = document.activeElement as HTMLElement | null;
      node.showModal();
      const overflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { node.close(); document.body.style.overflow = overflow; previous?.focus(); };
    }
  }, [open]);
  return <dialog ref={dialog} className={s.dialog} aria-labelledby="checkout-thanks-title" aria-describedby="checkout-thanks-body" onCancel={e => { e.preventDefault(); onClose(); }}>
    <div className={s.dialogTop}><span>PayID copied</span><button autoFocus onClick={onClose} aria-label="Close thank-you panel">Close ×</button></div>
    <Image src="/images/branding/asterisk.png" alt="" width={48} height={48} className={s.asterisk} />
    <h2 id="checkout-thanks-title">good choice<br />btw.</h2>
    <p id="checkout-thanks-body">Thank you for shopping with Anywears.<br /><br />An independent fashion archive exploring the intersection of secondhand fashion, personal style and data-driven discovery.</p>
    <p className={s.instruction}>Continue to payment in your banking app.</p>
    <Link href="/" className={s.explore}>Explore Anywears <span aria-hidden="true">↗</span></Link>
    <div className={s.links}><Link href="/archive">The Archive</Link><Link href="/intelligence">Fashion Intelligence</Link><a href={depop}>Shop on Depop</a></div>
    <button className={s.dismiss} onClick={onClose}>Back to payment</button>
  </dialog>;
}
