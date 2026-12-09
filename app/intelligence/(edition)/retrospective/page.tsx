import type { Metadata } from "next";
import { loadIntelligence } from "@/lib/intelligence/data";
import { MonthlyBars } from "../MonthlyBars";
import Trends from "./Trends";
import styles from "../edition.module.css";

export const metadata: Metadata = { title: "The Retrospective | Anywears Intelligence" };

const statusNote = (status: string) => status === "pending_approval"
  ? "These figures are pending publication approval."
  : "There are no publishable values for this edition.";

function Distribution({ title, data }: { title: string; data: { status: string; values: { label: string; items: number }[] } }) {
  const top = Math.max(1, ...data.values.map(({ items }) => items));
  return (
    <section className={styles.band}>
      <h2>{title}</h2>
      {data.values.length ? (
        <ul className={styles.distribution}>
          {data.values.map(({ label, items }) => <li key={label}>
            <span>{label}</span><span aria-hidden="true" style={{ width: `${100 * items / top}%` }} /><strong>{items}</strong>
          </li>)}
        </ul>
      ) : <p>{statusNote(data.status)}</p>}
    </section>
  );
}

export default async function Retrospective() {
  const { retrospective: data } = await loadIntelligence();
  const monthly = data.monthly_sales;
  return (
    <>
      <header className={styles.intro}>
        <p className={styles.mono}>01 / Retrospective</p>
        <h1>The Retrospective</h1>
        <p>Secondhand sales and Australian search interest offer two views of what we wore.</p>
      </header>
      <section className={styles.band}>
        <h2>What sold on Depop</h2>
        {data.totals.values.length ? (
          <dl className={styles.statline}>{data.totals.values.map(({ metric, count }) => (
            <div key={metric}><dt>{metric === "items" ? "Items sold" : "Orders"}</dt><dd>{count}</dd></div>
          ))}</dl>
        ) : <p>{statusNote(data.totals.status)}</p>}
        {monthly.values.some(({ value }) => value !== null) ? <MonthlyBars
          label="Monthly sales" valueLabel={monthly.mode === "index" ? "Sales index (0–100)" : "Items sold"}
          ceiling={monthly.mode === "index" ? 100 : Math.max(1, ...monthly.values.map(({ value }) => value ?? 0))}
          points={monthly.values.map(({ month, value, coverage }) => ({ month, value, note: coverage }))}
        /> : <p className={styles.note}>Monthly sales charts will appear when approved values are available.</p>}
      </section>
      <div className={styles.columns}>
        <Distribution title="Fashion categories" data={data.fashion_categories} />
        <Distribution title="Aesthetics" data={data.aesthetics} />
      </div>
      <section className={styles.band}>
        <h2>What Australia searched for</h2>
        <Trends series={data.google_trends.series} salesStatus={data.google_trends.sales_comparison_status} />
      </section>
    </>
  );
}
