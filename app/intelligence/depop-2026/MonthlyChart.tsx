"use client";

import { useState } from "react";
import Asterisk from "../Asterisk";
import { months } from "./snapshot";

const peak = Math.max(...months.map(({ items }) => items));
const peakIndex = months.findIndex(({ items }) => items === peak);

export default function MonthlyChart() {
  const [selected, setSelected] = useState(peakIndex);
  const month = months[selected];
  const partial = "partial" in month && month.partial;

  return (
    <figure className="mt-5">
      <figcaption
        role="status"
        aria-atomic="true"
        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-y border-brand-blue/25 py-3"
      >
        <span className="font-mono text-sm">{month.label}{partial ? " 1–7" : ""}</span>
        <span className="text-sm">
          <strong className="mr-1 text-xl tabular-nums">{month.items}</strong> items sold
        </span>
      </figcaption>
      <div role="group" aria-label="Select a month" className="grid grid-cols-12 pt-4">
        {months.map((entry, index) => {
          const active = selected === index;
          const isPartial = "partial" in entry && entry.partial;

          return (
            <button
              key={entry.label}
              type="button"
              aria-label={`${entry.label}${isPartial ? " 1 to 7" : ""}, ${entry.items} items sold`}
              aria-pressed={active}
              onClick={() => setSelected(index)}
              className="group flex min-h-44 min-w-0 cursor-pointer flex-col items-center px-0.5 pb-1 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue sm:px-1.5"
            >
              <span aria-hidden="true" className="flex h-36 w-full items-end border-b border-brand-blue/25 sm:h-48">
                <span
                  style={{ height: `${entry.items / peak * 100}%` }}
                  className={`block min-h-1 w-full ${active ? "bg-brand-blue" : "bg-brand-blue/40 group-hover:bg-brand-blue/65"}`}
                />
              </span>
              <span aria-hidden="true" className={`mt-2 text-[10px] sm:text-xs ${active ? "font-bold underline underline-offset-4" : ""}`}>
                {entry.label.slice(0, 3)}
                {isPartial && <sup><Asterisk className="inline-block h-auto w-2" sizes="8px" /></sup>}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs leading-relaxed">
        <Asterisk className="inline-block h-auto w-2 align-baseline" sizes="8px" /> December covers the first seven days.
      </p>
    </figure>
  );
}
