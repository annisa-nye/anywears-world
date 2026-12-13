import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "anywears_studio";
export function configured() {
  return (process.env.STUDIO_PASSWORD?.length ?? 0) >= 32 && (process.env.STUDIO_SESSION_SECRET?.length ?? 0) >= 32;
}
export function equal(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
function sign(value: string) {
  return createHmac("sha256", process.env.STUDIO_SESSION_SECRET!).update(value).digest("hex");
}
export function session() {
  if (!configured()) throw new Error("Studio authentication is not configured");
  const expires = String(Date.now() + 7 * 86400000);
  return `${expires}.${sign(expires)}`;
}
export function authenticated(value?: string) {
  if (!configured() || !value) return false;
  const [expires, signature] = value.split(".");
  return /^\d+$/.test(expires) && Number(expires) > Date.now() && equal(signature ?? "", sign(expires));
}
