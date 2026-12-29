import type { Metadata } from "next";
import AnywearsCheckout from "@/components/market/AnywearsCheckout";
import { sellers } from "@/lib/market/sellers";

export const metadata: Metadata = {
  title: "Pay Anywears — checkout demo",
  description: "Preview the Anywears checkout and digital business card.",
};

// The public portfolio example deliberately never reads a real PayID or recipient.
const DEMO_PAY_ID = { id: "04XX XXX XXX", recipient: "Anywears" };

export default function PayPage() {
  const depop = sellers.anywears.links.find(link => link.name === "Depop");
  const rating = depop && "reviews" in depop ? depop.reviews.rating : 0;
  return <AnywearsCheckout payId={DEMO_PAY_ID} depopRating={rating} demo />;
}
