import { NextResponse, type NextRequest } from "next/server";
import { getGuestSeller } from "@/lib/market/sellers";
import { authenticated, COOKIE } from "@/lib/studio/auth";
export function proxy(request: NextRequest) {
  const { nextUrl } = request;
  if (nextUrl.pathname.startsWith("/studio") || nextUrl.pathname.startsWith("/api/studio")) {
    const path = nextUrl.pathname;
    if (path === "/studio/login" || path === "/api/studio/session") return NextResponse.next();
    if (!authenticated(request.cookies.get(COOKIE)?.value)) {
      return path.startsWith("/api/") ? NextResponse.json({ error: "Please sign in again." }, { status: 401 }) : NextResponse.redirect(new URL("/studio/login", request.url));
    }
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Referrer-Policy", "same-origin");
    response.headers.set("X-Content-Type-Options", "nosniff");
    return response;
  }
  const slug = nextUrl.pathname.split("/")[2];
  if (getGuestSeller(slug)) return NextResponse.next({ headers: { "Cache-Control": "private, no-store" } });
  return new Response("Seller page not found.", { status: 404, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
export const config = { matcher: ["/market/:slug", "/studio/:path*", "/api/studio/:path*"] };
