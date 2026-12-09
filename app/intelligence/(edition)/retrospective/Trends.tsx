"use client";

import { useState } from "react";
import type { TrendSeries } from "@/lib/intelligence/data";
import { MonthlyBars } from "../MonthlyBars";
import styles from "../edition.module.css";

export default function Trends({ series, salesStatus }: { series: TrendSeries[]; salesStatus: string }) {
  const available = series.filter((term) => term.values.some((point) => point.interest !== null));
  const [term, setTerm] = useState(available[0]?.term ?? "");
  const selected = available.find((entry) => entry.term === term) ?? available[0];
  const showComparison = selected?.values.some((point) => point.sales_index !== null);
  return (
    <>
      {selected ? <>
        <div className={styles.filterbar}><label>Search term
          <select value={selected.term} onChange={(event) => setTerm(event.target.value)}>
            {available.map((entry) => <option key={entry.term}>{entry.term}</option>)}
          </select>
        </label></div>
        <MonthlyBars label={selected.term} ceiling={100} valueLabel="Australian search interest"
          comparisonLabel={showComparison ? "Approved sales index" : undefined}
          points={selected.values.map((point) => ({
            month: point.month, value: point.interest, comparison: point.sales_index,
            note: point.interest === null ? "Missing or partial" : point.low_volume ? "Low search volume" : undefined,
          }))} />
        <p className={styles.note}>Scale 0–100 within {selected.comparison_group}. Blank months have no usable value. Search interest is relative to its query batch.</p>
      </> : <p>Australian search-interest data is pending for this edition.</p>}
      {salesStatus === "pending_approval" ? <p className={styles.note}>The sales comparison is pending approval.</p>
        : salesStatus !== "available" ? <p className={styles.note}>There are no publishable matching sales months for comparison.</p>
        : selected && !showComparison ? <p className={styles.note}>There are no approved sales-index values for this term.</p> : null}
    </>
  );
}
