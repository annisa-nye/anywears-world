import type { NextRequest } from "next/server";
import { getGuestSeller } from "@/lib/market/sellers";

export function proxy({ nextUrl }: NextRequest) {
  const slug = nextUrl.pathname.split("/")[2];

  // Reject unavailable guests before the App Router starts streaming.
  if (getGuestSeller(slug)) return;

  return new Response("Seller page not found.", {
    status: 404,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}

export const config = {
  matcher: "/market/:slug",
};
