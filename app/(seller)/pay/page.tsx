import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MARKET_MODE } from "@/lib/market/config";
import AnywearsPayment from "@/components/market/AnywearsPayment";
import { sellers, getPayId } from "@/lib/market/sellers";

export const metadata: Metadata = {
  title: "Pay Anywears",
  description: "Pay and find Anywears online.",
};

export default function PayPage() {
  if (!MARKET_MODE) redirect("/");
  return <AnywearsPayment payId={getPayId(sellers.anywears.payment)} />;
}
