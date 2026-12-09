import { monthName } from "@/lib/intelligence/format";
import styles from "./edition.module.css";

type Point = { month: string; value: number | null; comparison?: number | null; note?: string };

export function MonthlyBars({ label, points, ceiling, comparisonLabel, valueLabel = "Value" }: {
  label: string; points: Point[]; ceiling: number; comparisonLabel?: string; valueLabel?: string;
}) {
  return (
    <figure className={styles.chart}>
      <figcaption>{label}</figcaption>
      <div aria-hidden="true" className={styles.bars}>
        {points.map(({ month, value, comparison }) => (
          <div key={month} className={styles.barCell}>
            <div className={styles.barTrack}>
              {value !== null ? <span className={styles.bar} style={{ height: value ? `${100 * value / ceiling}%` : "2px" }} /> : null}
              {comparison != null ? <span className={styles.comparisonBar} style={{ height: comparison ? `${100 * comparison / ceiling}%` : "2px" }} /> : null}
            </div>
            <span className={styles.barLabel}>{monthName(month)}</span>
          </div>
        ))}
      </div>
      {comparisonLabel && <p className={styles.note}>Cobalt — {valueLabel}. Pink — {comparisonLabel}.</p>}
      <details className={styles.details}>
        <summary>Read chart values</summary>
        <table className={styles.table}>
          <thead><tr><th scope="col">Month</th><th scope="col">{valueLabel}</th>{comparisonLabel && <th scope="col">{comparisonLabel}</th>}<th scope="col">Coverage</th></tr></thead>
          <tbody>{points.map(({ month, value, comparison, note }) => (
            <tr key={month}><th scope="row">{monthName(month)} {month.slice(0, 4)}</th><td>{value ?? "Unavailable"}</td>
              {comparisonLabel && <td>{comparison ?? "Unavailable"}</td>}<td>{note ?? "—"}</td></tr>
          ))}</tbody>
        </table>
      </details>
    </figure>
  );
}
