import type { Metadata, Viewport } from "next";
import AnywearsCheckout from "@/components/market/AnywearsCheckout";
import { checkoutDemo } from "@/lib/market/checkout-demo";

export const metadata: Metadata = {
  title: "Anywears Studio — Interactive checkout demo",
  description: "Try the Anywears market checkout experience with fictional payment details. No payment is requested or accepted.",
  robots: { index: false, follow: true },
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function CheckoutDemoPage() {
  return <AnywearsCheckout payId={checkoutDemo} depopRating={5} demo backHref="/for-sellers" />;
}
