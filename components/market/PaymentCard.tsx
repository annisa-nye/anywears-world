import { Suspense } from "react";
import { connection } from "next/server";
import type { SellerConfig } from "@/lib/market/types";
import { getPayId } from "@/lib/market/sellers";
import CopyPayId from "./CopyPayId";

export default function PaymentCard({ seller }: { seller: SellerConfig }) {
  const { payment } = seller;

  return (
    <details className="group border border-(--seller-primary) text-(--seller-primary)">
      <summary className="seller-payment-summary cursor-pointer bg-(--seller-primary) px-4 py-4 text-(--seller-accent) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--seller-primary) sm:px-6 sm:py-5">
        <span className="flex items-center justify-between gap-3 font-mono text-xs uppercase tracking-[0.14em]">
          {payment.label ?? seller.name} / {payment.method}
          <span aria-hidden="true" className="text-2xl leading-none">✳</span>
        </span>
        <span className="mt-4 block text-3xl font-medium leading-none tracking-tight sm:text-4xl">
          {payment.headline}
        </span>
        <span className="mt-4 flex items-center justify-between gap-3 border-t border-current/40 pt-2 text-sm">
          <span className="group-open:hidden">Tap to reveal PayID.</span>
          <span className="hidden group-open:inline">Hide PayID</span>
          <span aria-hidden="true" className="text-lg leading-none motion-safe:transition-transform group-open:rotate-180">↓</span>
        </span>
      </summary>

      <div className="market-reveal px-4 py-4 sm:px-6 sm:py-5">
        {seller.permanent ? (
          <PaymentDetails seller={seller} />
        ) : (
          <Suspense>
            <PaymentDetails seller={seller} />
          </Suspense>
        )}
      </div>
    </details>
  );
}

async function PaymentDetails({ seller }: { seller: SellerConfig }) {
  // Guest PayIDs must never be captured in a prerendered route or prefetch shell.
  if (!seller.permanent) await connection();

  const { payment } = seller;
  const payId = getPayId(payment);

  return payId ? (
    <>
      <dl className="mb-3 grid gap-2">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide">PayID</dt>
          <dd className="select-text break-all text-lg font-semibold">{payId.id}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide">Registered recipient name</dt>
          <dd className="wrap-break-word">{payId.recipient}</dd>
        </div>
      </dl>
      <CopyPayId
        id={payId.id}
        thankYou={payment.thankYou}
        signature={payment.thankYouSignature}
      />
      <p className="mt-3 text-sm leading-relaxed text-(--seller-text)">
        Paste the PayID into your banking app and enter the agreed total. Confirm the recipient name before sending, then ask your seller to verify receipt.
      </p>
    </>
  ) : (
    <p className="text-sm text-(--seller-text)">Please ask your seller for payment details.</p>
  );
}
