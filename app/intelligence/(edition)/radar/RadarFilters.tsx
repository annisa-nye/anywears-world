"use client";

import { useState } from "react";
import type { Search } from "@/lib/intelligence/data";
import { money } from "@/lib/intelligence/format";
import styles from "../edition.module.css";

const coverageNotes: Record<string, string> = {
  additional_results_not_collected: "Only the first page was collected.",
  search_results_capped: "The provider capped the search results.",
  provider_coverage_incomplete: "The provider reported incomplete coverage.",
  provider_reported_partial: "The provider marked this response as partial.",
  results_excluded_by_relevance: "Results without enough relevance evidence are excluded from price and favourite statistics.",
  no_relevant_results: "No listings met the relevance rule for this search.",
};

function PriceRange({ price, ceiling }: { price: Search["prices"][number]; ceiling: number }) {
  const { q1_cents, median_cents, q3_cents, currency, observations } = price;
  return (
    <figure className={styles.quartile}>
      <figcaption>{currency} · {observations} priced {observations === 1 ? "listing" : "listings"}</figcaption>
      <div className={styles.range} aria-hidden="true">
        <span style={{ left: `${100 * q1_cents / ceiling}%`, width: `${100 * (q3_cents - q1_cents) / ceiling}%` }} />
        <b style={{ left: `${100 * median_cents / ceiling}%` }} />
      </div>
      <dl>
        <div><dt>Lower quartile</dt><dd>{money(q1_cents, currency)}</dd></div>
        <div><dt>Median ask</dt><dd>{money(median_cents, currency)}</dd></div>
        <div><dt>Upper quartile</dt><dd>{money(q3_cents, currency)}</dd></div>
      </dl>
    </figure>
  );
}

type Domain = { domain: string; observed_listing_count: number | null; relevant_listing_count: number | null };
export default function RadarFilters({ domains, searches }: { domains: Domain[]; searches: Search[] }) {
  const [domain, setDomain] = useState(domains[0]?.domain ?? "");
  const [keyword, setKeyword] = useState("");
  const active = domains.find((entry) => entry.domain === domain);
  const domainSearches = searches.filter((entry) => entry.domain === domain);
  const visible = domainSearches.filter((entry) => keyword ? entry.keyword === keyword : entry.raw_listing_count !== null);
  const ceilings = new Map<string, number>();
  for (const { prices } of domainSearches) {
    for (const price of prices) ceilings.set(price.currency, Math.max(ceilings.get(price.currency) ?? 1, price.q3_cents));
  }
  return (
    <>
      <div className={styles.filterbar}>
        <label>Marketplace domain
          <select value={domain} onChange={(event) => { setDomain(event.target.value); setKeyword(""); }}>
            {domains.map((entry) => <option key={entry.domain}>{entry.domain}</option>)}
          </select>
        </label>
        <label>Keyword
          <select value={keyword} onChange={(event) => setKeyword(event.target.value)}>
            <option value="">All collected keywords</option>
            {domainSearches.map((entry) => <option key={entry.keyword} value={entry.keyword}>
              {entry.keyword}{entry.raw_listing_count === null ? " (no sample)" : ""}
            </option>)}
          </select>
        </label>
      </div>
      <p role="status" className={styles.note}>{domain || "Marketplace"} · {visible.filter((entry) => entry.raw_listing_count !== null).length} sampled searches shown</p>
      <dl className={styles.statline}>
        <div><dt>Observed listings in domain</dt><dd>{active?.observed_listing_count ?? "Unavailable"}</dd></div>
        <div><dt>Relevant listings in domain</dt><dd>{active?.relevant_listing_count ?? "Unavailable"}</dd></div>
      </dl>
      {visible.length ? visible.map((entry) => (
        <article key={entry.keyword} className={styles.observation}>
          <h3>{entry.keyword}</h3>
          {entry.raw_listing_count === null ? <p className={styles.note}>No usable sample has been collected for this keyword and domain.</p> : <>
            <p className={styles.note}>{entry.raw_listing_count} observed · {entry.relevant_listing_count} relevant · Median favourites: {entry.favourites?.median ?? "Unavailable"}</p>
            {entry.prices.length ? entry.prices.map((price) => <PriceRange key={price.currency} price={price} ceiling={ceilings.get(price.currency) ?? 1} />)
              : <p className={styles.note}>No usable asking prices among relevant listings.</p>}
            {entry.placement && <p className={styles.note}>{entry.placement.organic.listings} organic · {entry.placement.promoted.listings} promoted · {entry.placement.unknown.listings} placement unknown</p>}
            {entry.warnings.length > 0 && <details className={styles.details}>
              <summary>Sample coverage</summary>
              <ul className={styles.note}>{[...new Set(entry.warnings.map((warning) => coverageNotes[warning] ?? "The sample has an additional provider coverage warning."))].map((message) => <li key={message}>{message}</li>)}</ul>
            </details>}
          </>}
        </article>
      )) : <p>No usable samples are available for this domain.</p>}
    </>
  );
}
