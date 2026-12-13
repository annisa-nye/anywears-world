import { NextRequest, NextResponse } from "next/server";
import { configured, COOKIE, equal, session } from "@/lib/studio/auth";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
  if (!configured()) return NextResponse.json({ error: "Set STUDIO_PASSWORD and STUDIO_SESSION_SECRET to independent random values of at least 32 characters." }, { status: 503 });
  const data = await request.formData();
  if (!equal(String(data.get("password") ?? ""), process.env.STUDIO_PASSWORD!)) {
    return NextResponse.redirect(new URL("/studio/login?error=1", request.url), 303);
  }
  const response = NextResponse.redirect(new URL("/studio", request.url), 303);
  response.cookies.set(COOKIE, session(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 604800 });
  return response;
}
export async function DELETE(request: NextRequest) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
