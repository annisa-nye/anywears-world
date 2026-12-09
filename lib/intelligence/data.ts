import snapshot from "./anywears-world-v1.json";

type Distribution = { label: string; items: number };
type SalesBlock<T> = { status: string; values: T[] };
export type TrendSeries = {
  term: string;
  comparison_group: string;
  values: { month: string; interest: number | null; sales_index: number | null; low_volume: boolean }[];
};
type Favourites = { median: number | null; total: number | null; listings_with_count: number };
export type Search = {
  domain: string;
  keyword: string;
  status: string;
  raw_listing_count: number | null;
  relevant_listing_count: number | null;
  relevance_counts: Record<string, number> | null;
  prices: { currency: string; observations: number; q1_cents: number; median_cents: number; q3_cents: number }[];
  favourites: Favourites | null;
  placement: Record<string, Favourites & { listings: number }> | null;
  warnings: string[];
};
export type Listing = {
  domain: string;
  title: string;
  brand: string | null;
  asking_price_cents: number | null;
  currency: string | null;
  favourites: number | null;
  url: string;
  observed_at: string;
  reference_median_cents?: number;
  comparable_listings?: number;
  percent_below_reference?: number;
};
type IntelligenceFeed = {
  schema_version: number;
  retrospective: {
    totals: SalesBlock<{ metric: string; count: number }>;
    monthly_sales: SalesBlock<{ month: string; value: number | null; coverage: string }> & { mode: string | null };
    fashion_categories: SalesBlock<Distribution>;
    aesthetics: SalesBlock<Distribution>;
    google_trends: { status: string; sales_comparison_status: string; geography: string; series: TrendSeries[] };
  };
  fashion_radar: {
    latest_collection_at: string | null;
    domains: { domain: string; observed_listing_count: number | null; relevant_listing_count: number | null }[];
    searches: Search[];
  };
  discovery: { interesting: Listing[]; affordable: Listing[]; below_reference: Listing[] };
};

// The edition is the only consumer of this provider. Replace this boundary for a hosted feed.
export async function loadIntelligence(): Promise<IntelligenceFeed> {
  if (snapshot.schema_version !== 1) throw new Error("Unsupported Anywears Intelligence feed version");
  return snapshot;
}
