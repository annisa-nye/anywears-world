"use client";

import { useContext } from "react";
import { PayIdCopyContext } from "./PayIdCopyContext";

export default function AnywearsDirectoryHeading() {
  const copied = useContext(PayIdCopyContext)?.copied ?? false;
  const line = "col-start-1 row-start-1 motion-safe:transition-opacity motion-safe:duration-200";

  return (
    <h2
      id="anywears-directory-heading"
      className="grid text-[clamp(1.75rem,6vw,2.5rem)] leading-tight font-medium tracking-[-0.055em]"
    >
      <span aria-hidden={copied} className={`${line} ${copied ? "opacity-0" : "opacity-100"}`}>
        until next wear.
      </span>
      <span aria-hidden={!copied} className={`${line} ${copied ? "opacity-100" : "opacity-0"}`}>
        wear it well.
      </span>
    </h2>
  );
}
