"use client";

import { useEffect, useRef, useState } from "react";

export function useClipboard(resetAfter?: number) {
  const [status, setStatus] = useState<"idle" | "copying" | "copied" | "failed">("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  async function copy(value: string) {
    if (status === "copying") return false;

    clearTimeout(resetTimer.current);
    setStatus("copying");
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
      if (resetAfter !== undefined) {
        resetTimer.current = setTimeout(() => setStatus("idle"), resetAfter);
      }
      return true;
    } catch {
      setStatus("failed");
      return false;
    }
  }

  function reset() {
    clearTimeout(resetTimer.current);
    setStatus("idle");
  }

  return { copy, status, reset };
}
