import type { Metadata } from "next";
import AnywearsDirectory from "@/components/market/AnywearsDirectory";
import { PayIdCopyProvider } from "@/components/market/PayIdCopyContext";
import SellerPage from "@/components/market/SellerPage";
import { sellers } from "@/lib/market/sellers";

export const metadata: Metadata = {
  title: "Pay Anywears",
  description: "Pay and find Anywears online.",
};

export default function PayPage() {
  return (
    <PayIdCopyProvider>
      <SellerPage seller={sellers.anywears} LinkDirectory={AnywearsDirectory} compact />
    </PayIdCopyProvider>
  );
}
