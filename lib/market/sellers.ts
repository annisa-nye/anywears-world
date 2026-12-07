import { shops } from "@/lib/shop-links";
import type { MarketLink, SellerConfig } from "./types";

function httpsUrl(value?: string) {
  const href = value?.trim() ?? "";
  if (!URL.canParse(href)) return undefined;
  const url = new URL(href);
  return url.protocol === "https:" ? url.href : undefined;
}

function configuredLinks(entries: { name: string; url?: string }[]): MarketLink[] {
  return entries.flatMap(({ name, url }) => {
    const href = httpsUrl(url);
    return href ? [{ name, href }] : [];
  });
}

const anywearsShops = shops.map(({ name, href, username }) => ({
  descriptor: username,
  reviews: { rating: 5, count: name === "depop" ? 195 : 33 },
  name: name === "depop" ? "Depop" : "Vinted",
  href: httpsUrl(
    name === "depop" ? process.env.MARKET_ANYWEARS_DEPOP_URL : process.env.MARKET_ANYWEARS_VINTED_URL,
  ) ?? href,
}));
export const sellers = {
  anywears: {
    name: "Anywears",
    location: "Melbourne → Berlin",
    logo: { src: "/images/branding/flower.png", alt: "" },
    theme: {
      background: "#F8F7F4",
      primary: "#1e1ea4",
      accent: "#fac9ff",
      text: "#242424",
      wordmark: "sans",
      lowercase: true,
    },
    payment: {
      method: "PayID",
      payIdEnv: "MARKET_ANYWEARS_PAY_ID",
      recipientEnv: "MARKET_ANYWEARS_RECIPIENT",
      headline: "found a keeper?",
      thankYou: "good taste, by the way.",
      thankYouSignature: "— annisa",
    },
    links: [
      ...anywearsShops,
      { name: "Website", href: httpsUrl(process.env.MARKET_ANYWEARS_WEBSITE_URL) ?? "/", descriptor: "anywears.world" },
    ],
    email: "desk@anywears.world",
    active: true,
    permanent: true,
  },
  vivian: {
    name: "Vivian",
    theme: {
      background: "#f8f1e9",
      primary: "#43273e",
      accent: "#f5dee9",
      text: "#30252c",
      wordmark: "serif",
    },
    payment: {
      method: "PayID",
      payIdEnv: "MARKET_VIVIAN_PAY_ID",
      recipientEnv: "MARKET_VIVIAN_RECIPIENT",
      headline: "Pay Vivian",
      thankYou: "Thank you for shopping with me. — Vivian",
    },
    links: configuredLinks([
      { name: "Depop", url: process.env.MARKET_VIVIAN_DEPOP_URL },
      { name: "Vinted", url: process.env.MARKET_VIVIAN_VINTED_URL },
      { name: "Instagram", url: process.env.MARKET_VIVIAN_INSTAGRAM_URL },
      { name: "TikTok", url: process.env.MARKET_VIVIAN_TIKTOK_URL },
      { name: "Website", url: process.env.MARKET_VIVIAN_WEBSITE_URL },
    ]),
    active: (process.env.MARKET_VIVIAN_ACTIVE ?? "true").trim().toLowerCase() === "true",
    permanent: false,
    poweredByAnywears: process.env.MARKET_VIVIAN_POWERED_BY_ANYWEARS === "true",
  },
} satisfies Record<string, SellerConfig>;

const guestSellers = new Map<string, SellerConfig>(
  Object.entries(sellers).filter(([, seller]) => !seller.permanent && seller.active),
);

export function getGuestSeller(slug: string) {
  return guestSellers.get(slug);
}

export function getGuestSlugs() {
  return Array.from(guestSellers.keys());
}

export function getPayId({ payIdEnv, recipientEnv }: SellerConfig["payment"]) {
  const id = process.env[payIdEnv]?.trim();
  const recipient = process.env[recipientEnv]?.trim();
  return id && recipient ? { id, recipient } : null;
}
