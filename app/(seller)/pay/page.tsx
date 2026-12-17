import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MARKET_MODE } from "@/lib/market/config";
import AnywearsCheckout from "@/components/market/AnywearsCheckout";
import { sellers, getPayId } from "@/lib/market/sellers";

export const metadata: Metadata = {
  title: "Pay Anywears",
  description: "Pay and find Anywears online.",
};

export default function PayPage() {
  if (!MARKET_MODE) redirect("/");
  const depop = sellers.anywears.links.find(link => link.name === "Depop");
  const rating = depop && "reviews" in depop ? depop.reviews.rating : 0;
  return <AnywearsCheckout payId={getPayId(sellers.anywears.payment)} depopRating={rating} />;
}
