import type { Metadata } from "next";
import { MARKET_MODE } from "@/lib/market/config";
import AnywearsCheckout from "@/components/market/AnywearsCheckout";
import { sellers, getPayId } from "@/lib/market/sellers";
import { checkoutDemo } from "@/lib/market/checkout-demo";

export const metadata: Metadata = {
  title: "Pay Anywears",
  description: "Pay and find Anywears online, or try the clearly labelled checkout demonstration.",
};

export default function PayPage() {
  const depop = sellers.anywears.links.find(link => link.name === "Depop");
  const rating = depop && "reviews" in depop ? depop.reviews.rating : 0;
  const payment = MARKET_MODE ? getPayId(sellers.anywears.payment) : null;
  // Outside a configured market session the original QR route is a safe, clearly labelled demo.
  return <AnywearsCheckout payId={payment ?? checkoutDemo} depopRating={rating} demo={!payment} />;
}
