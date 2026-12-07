"use client";

import type { ReactNode } from "react";
import { useClipboard } from "./useClipboard";

export default function EmailDirectoryRow({
  email,
  className,
  children,
}: {
  email: string;
  className: string;
  children: ReactNode;
}) {
  const { copy, status } = useClipboard(2000);
  const copied = status === "copied";
  const failed = status === "failed";

  return (
    <>
      <button
        type="button"
        aria-disabled={status === "copying" || undefined}
        aria-label={copied ? undefined : `Copy ${email}`}
        onClick={() => void copy(email)}
        className={`${className} w-full cursor-pointer text-left`}
      >
        {children}
        <span className="text-right text-xs leading-tight text-brand-blue/85 select-text sm:text-sm">
          {copied ? "Copied!" : email}
        </span>
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3.5 self-center justify-self-end"
        >
          {copied ? (
            <path d="m5 12 4 4L19 6" />
          ) : (
            <>
              {/*
                Copy icon from Lucide. Copyright (c) 2026 Lucide Icons and Contributors.
                Permission to use, copy, modify, and/or distribute this software for any
                purpose with or without fee is hereby granted, provided that the above
                copyright notice and this permission notice appear in all copies.
                ISC license terms: https://lucide.dev/license
              */}
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </>
          )}
        </svg>
      </button>
      <span role="status" className="sr-only">
        {copied && "Email address copied to clipboard."}
        {failed && `Couldn’t copy the email address. Try again or copy ${email} manually.`}
      </span>
    </>
  );
}
