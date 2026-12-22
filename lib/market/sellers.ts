import { shops } from "@/lib/shop-links";
import natashaWordmark from "@/public/images/sellers/natasha-wordmark.png";
import vivianWordmark from "@/public/images/sellers/vivian-wordmark.png";
import type { MarketLink, SellerConfig } from "./types";

function httpsUrl(value?: string) {
  const href = value?.trim() ?? "";
  if (!URL.canParse(href)) return undefined;
  const url = new URL(href);
  return url.protocol === "https:" ? url.href : undefined;
}

const guestTheme: SellerConfig["theme"] = {
  background: "#F8F7F4",
  primary: "#242424",
  accent: "#F8F7F4",
  text: "#242424",
  wordmark: "sans",
  wordmarkSize: "compact",
};

const guestPayment = {
  method: "PayID",
  label: "Market",
  headline: "found a keeper?",
} as const;

function guestSocialLinks(username: string, depopReviews: number, instagramUsername = username): MarketLink[] {
  return [
    {
      name: "Depop",
      href: `https://www.depop.com/${username}/`,
      descriptor: `@${username}`,
      reviews: { rating: 5, count: depopReviews },
    },
    {
      name: "Instagram",
      href: `https://www.instagram.com/${instagramUsername}/`,
      descriptor: `@${instagramUsername}`,
    },
    {
      name: "TikTok",
      href: `https://www.tiktok.com/@${username}`,
      descriptor: `@${username}`,
    },
  ];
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
    name: "Archival Loves",
    location: "Melbourne",
    headingLogo: { image: vivianWordmark, displayWidth: 272 },
    theme: guestTheme,
    payment: {
      ...guestPayment,
      payIdEnv: "MARKET_VIVIAN_PAY_ID",
      recipientEnv: "MARKET_VIVIAN_RECIPIENT",
    },
    links: guestSocialLinks("archivalloves", 267),
    active: (process.env.MARKET_VIVIAN_ACTIVE ?? "true").trim().toLowerCase() === "true",
    permanent: false,
  },
  natasha: {
    name: "Affluence Archive",
    location: "Melbourne",
    headingLogo: { image: natashaWordmark, displayWidth: 104 },
    theme: guestTheme,
    payment: {
      ...guestPayment,
      payIdEnv: "MARKET_NATASHA_PAY_ID",
      recipientEnv: "MARKET_NATASHA_RECIPIENT",
    },
    links: guestSocialLinks("affluencearchive", 236, "affluencearchive.shop"),
    active: (process.env.MARKET_NATASHA_ACTIVE ?? "true").trim().toLowerCase() === "true",
    permanent: false,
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
  // Anywears public checkout must not publish a mobile-number PayID.
  // Only publish an email-based PayID; guest seller settings are unchanged.
  if (payIdEnv === "MARKET_ANYWEARS_PAY_ID" && id && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id)) return null;
  return id && recipient ? { id, recipient } : null;
}
