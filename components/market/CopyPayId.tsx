"use client";

import { useContext } from "react";
import { PayIdCopyContext } from "./PayIdCopyContext";
import { useClipboard } from "./useClipboard";

export default function CopyPayId({
  id,
  thankYou,
  signature,
}: {
  id: string;
  thankYou?: string;
  signature?: string;
}) {
  const { copy, status } = useClipboard();
  const copied = status === "copied";
  const copyContext = useContext(PayIdCopyContext);

  async function copyPayId() {
    if (await copy(id)) copyContext?.markCopied();
  }

  return (
    <>
      <button
        type="button"
        aria-disabled={status === "copying" || undefined}
        onClick={copyPayId}
        className="min-h-11 w-full bg-(--seller-primary) px-4 py-2 font-medium text-(--seller-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--seller-primary)"
      >
        {copied ? "Copied" : "Copy PayID"}
      </button>
      <p role="status" className="text-sm">
        {copied && (
          <>
            <span className="sr-only">PayID copied to clipboard.</span>
            {thankYou && (
              <span className="market-reveal mt-2 block">
                {thankYou}
                {signature && <span className="mt-0.5 block">{signature}</span>}
              </span>
            )}
          </>
        )}
        {status === "failed" && (
          <span className="mt-2 block">Couldn&apos;t copy automatically. Touch and hold or select the PayID above to copy it manually.</span>
        )}
      </p>
    </>
  );
}
