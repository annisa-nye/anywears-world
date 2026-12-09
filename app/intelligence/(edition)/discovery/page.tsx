import type { Metadata } from "next";
import { loadIntelligence, type Listing } from "@/lib/intelligence/data";
import { money, observedDate } from "@/lib/intelligence/format";
import styles from "../edition.module.css";

export const metadata: Metadata = { title: "The Deal Finder | Anywears Intelligence" };

function ListingRows({ listings, compare = false }: { listings: Listing[]; compare?: boolean }) {
  return (
    <ul className={styles.feed}>
      {listings.map((entry) => (
        <li key={`${entry.domain}:${entry.url}`}>
          <a href={entry.url}>{entry.title} <span aria-hidden="true">↗</span></a>
          <small>{[entry.brand, entry.domain].filter(Boolean).join(" · ")}</small>
          <small>{entry.asking_price_cents !== null && entry.currency ? money(entry.asking_price_cents, entry.currency) : "Asking price unavailable"}
            {" · "}Observed <time dateTime={entry.observed_at}>{observedDate(entry.observed_at)}</time></small>
          {compare && entry.currency && entry.reference_median_cents != null ? (
            <p className={styles.note}>{entry.percent_below_reference}% below the observed reference median of {money(entry.reference_median_cents, entry.currency)}, based on {entry.comparable_listings} comparable listings.</p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
function ListingFeed({ listings }: { listings: Listing[] }) {
  return listings.length ? <>
    <ListingRows listings={listings.slice(0, 12)} />
    {listings.length > 12 && <details className={styles.details}><summary>More observed listings ({listings.length - 12})</summary>
      <ListingRows listings={listings.slice(12)} />
    </details>}
  </> : <p>No observations to show in this edition.</p>;
}
export default async function Discovery() {
  const { discovery } = await loadIntelligence();
  const archive = discovery.interesting.filter((item) => /\b(archive|archival|vintage|y2k|90s|00s)\b/i.test(item.title));
  const archiveKeys = new Set(archive.map(({ domain, url }) => `${domain}:${url}`));
  const other = discovery.interesting.filter(({ domain, url }) => !archiveKeys.has(`${domain}:${url}`));
  return (
    <>
      <header className={styles.intro}>
        <p className={styles.mono}>03 / Discovery</p>
        <h1>The Deal Finder</h1>
        <p>An edit of affordable finds, archive references and labels spotted in the sample.</p>
        <p className={styles.note}>Prices reflect the observation date. Follow the original listing to check price and availability.</p>
      </header>
      <nav className={styles.anchorLinks} aria-label="Discovery sections">
        <a href="#affordable">Affordable finds</a><a href="#archive-notes">Archive notes</a>
        <a href="#labels">Labels to note</a><a href="#reference">Below reference</a>
      </nav>
      <section className={styles.band} id="affordable"><h2>Affordable finds</h2>
        <p className={styles.note}>Listings within the edition’s price limits for each currency.</p>
        <ListingFeed listings={discovery.affordable} />
      </section>
      <section className={styles.band} id="archive-notes"><h2>Archive notes</h2>
        <p className={styles.note}>Listings with vintage or archive references in the seller’s title.</p>
        <ListingFeed listings={archive} />
      </section>
      <section className={styles.band} id="labels"><h2>Labels to note</h2>
        <p className={styles.note}>An edit of favourited pieces and lesser-seen labels from the observed catalogues.</p>
        <ListingFeed listings={other} />
      </section>
      <section className={styles.band} id="reference"><h2>Below reference</h2>
        {discovery.below_reference.length ? <ListingRows listings={discovery.below_reference} compare />
          : <p>No observed listings met the comparison requirements in this edition.</p>}
      </section>
    </>
  );
}
