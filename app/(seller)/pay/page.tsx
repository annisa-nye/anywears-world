import type { Metadata } from "next";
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
      <SellerPage seller={sellers.anywears} />
    </PayIdCopyProvider>
  );
}
