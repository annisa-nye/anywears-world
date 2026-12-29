import SiteHeader from "@/components/layout/SiteHeader";
import { MARKET_MODE } from "@/lib/market/config";
import MarketCheckout from "@/components/home/MarketCheckout";
import Landing from "@/components/home/Landing";
import About from "@/components/home/About";
import ArchivePreview from "@/components/home/ArchivePreview";
import BusinessCard from "@/components/home/BusinessCard";
import DepopShowcase from "@/components/home/DepopShowcase";
import SectionDivider from "@/components/layout/SectionDivider";

export default function Home() {
  return (
    <>
      <SiteHeader showJourney />

      <main>
        {MARKET_MODE ? (
          <div className="market-first-viewport">
            <Landing marketMode />
            <MarketCheckout />
          </div>
        ) : <Landing />}
        <About />
        <SectionDivider page="II" />
        <ArchivePreview />
        <SectionDivider page="III" />
        <DepopShowcase />
        <SectionDivider page="IV" />
        <BusinessCard />
        <SectionDivider page="V" />
         {/* Extra scroll space for the final sticky heading */}
         <div
          aria-hidden="true"
          className="h-24 bg-canvas md:h-32"
        />
      </main>
    </>
  );
}
