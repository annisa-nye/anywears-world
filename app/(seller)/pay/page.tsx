import type { Metadata } from "next";
import MarketCheckout from "@/components/market/MarketCheckout";
import { sellers, getPayId } from "@/lib/market/sellers";
import { shops } from "@/lib/shop-links";

export const metadata: Metadata = {
  title: "Pay Anywears",
  description: "Pay and find Anywears online.",
};

export default function PayPage() {
  return (
    <MarketCheckout payId={getPayId(sellers.anywears.payment)} depop={sellers.anywears.links.find(link => link.name === "Depop")?.href || shops[0].href} />
  );
}
