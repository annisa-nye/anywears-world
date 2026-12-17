import { Suspense } from "react";
import { connection } from "next/server";
import type { SellerConfig } from "@/lib/market/types";
import { getPayId } from "@/lib/market/sellers";
import AnywearsPayment from "./AnywearsPayment";

export default function SellerPage({ seller }: { seller: SellerConfig }) {
  return <Suspense><SellerPayment seller={seller} /></Suspense>;
}

async function SellerPayment({ seller }: { seller: SellerConfig }) {
  // Keep guest details out of the prerendered shell and resolve only this seller.
  if (!seller.permanent) await connection();
  return <AnywearsPayment seller={seller} payId={getPayId(seller.payment)} />;
}
