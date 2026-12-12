import type { StaticImageData } from "next/image";

export type MarketLink = {
  name: string;
  href: string;
  descriptor?: string;
  reviews?: { rating: number; count: number };
};

export type SellerTheme = {
  background: string;
  primary: string;
  accent: string;
  text: string;
  wordmark: "sans" | "serif" | "mono";
  wordmarkSize?: "compact";
  lowercase?: boolean;
};

export type SellerConfig = {
  name: string;
  location?: string;
  logo?: { src: string; alt: string };
  headingLogo?: { image: StaticImageData; displayWidth: number };
  tagline?: string;
  description?: string;
  theme: SellerTheme;
  payment: {
    method: "PayID";
    label?: string;
    payIdEnv: string;
    recipientEnv: string;
    headline: string;
    thankYou?: string;
    thankYouSignature?: string;
  };
  links?: MarketLink[];
  email?: string;
  shopStats?: {
    link: MarketLink;
    entries: { value: string; label: string }[];
  };
  active: boolean;
  permanent: boolean;
  poweredByAnywears?: boolean;
};
