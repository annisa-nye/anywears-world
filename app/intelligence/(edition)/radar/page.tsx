import type { Metadata } from "next";
import { loadIntelligence } from "@/lib/intelligence/data";
import { observedDate } from "@/lib/intelligence/format";
import RadarFilters from "./RadarFilters";
import styles from "../edition.module.css";

export const metadata: Metadata = { title: "The Fashion Radar | Anywears Intelligence" };

export default async function Radar() {
  const { fashion_radar: radar } = await loadIntelligence();
  return (
    <>
      <header className={styles.intro}>
        <p className={styles.mono}>02 / Radar</p>
        <h1>The Fashion Radar</h1>
        <p>Asking prices and listing activity from the latest observed Vinted searches.</p>
      </header>
      <section className={styles.band}>
        <h2>The observed sample</h2>
        <p className={styles.note}>{radar.latest_collection_at
          ? <>Last collected <time dateTime={radar.latest_collection_at}>{observedDate(radar.latest_collection_at)}</time>.</>
          : "Collection date pending."}</p>
        <RadarFilters domains={radar.domains} searches={radar.searches} />
      </section>
      <section className={styles.band}>
        <h2>How to read the radar</h2>
        <p className={styles.note}>Each keyword samples one relevance-ranked page per requested Vinted domain. Prices and favourites describe relevant observed listings. The cobalt range covers the middle half of priced listings, with the median marked in pink. Each currency has its own scale.</p>
        <p className={styles.note}>Domain suffixes identify collection requests. Seller locations and geographic coverage are unverified. Asking prices do not establish transaction prices, and favourites measure listing engagement.</p>
      </section>
    </>
  );
}
