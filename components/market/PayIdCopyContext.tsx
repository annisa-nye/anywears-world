"use client";

import { createContext, useState, type ReactNode } from "react";

export const PayIdCopyContext = createContext<{
  copied: boolean;
  markCopied: () => void;
} | null>(null);

export function PayIdCopyProvider({ children }: { children: ReactNode }) {
  const [copied, setCopied] = useState(false);

  return (
    <PayIdCopyContext.Provider value={{ copied, markCopied: () => setCopied(true) }}>
      {children}
    </PayIdCopyContext.Provider>
  );
}
