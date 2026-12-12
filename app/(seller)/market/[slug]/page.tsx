import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import SellerPage from "@/components/market/SellerPage";
import { getGuestSeller, getGuestSlugs } from "@/lib/market/sellers";

export function generateStaticParams() {
  const slugs = getGuestSlugs();
  // Cache Components requires a sample even when every guest is inactive.
  return (slugs.length ? slugs : ["__no-active-sellers__"]).map((slug) => ({ slug }));
}

async function requireGuest(params: PageProps<"/market/[slug]">["params"]) {
  const { slug } = await params;
  const seller = getGuestSeller(slug);
  if (!seller) notFound();
  return seller;
}

export async function generateMetadata({ params }: PageProps<"/market/[slug]">): Promise<Metadata> {
  const seller = await requireGuest(params);
  return { title: `Pay ${seller.name}`, description: seller.tagline ?? `Pay and find ${seller.name} online.` };
}

async function GuestSeller({ params }: Pick<PageProps<"/market/[slug]">, "params">) {
  return <SellerPage seller={await requireGuest(params)} />;
}

export default function GuestSellerPage({ params }: PageProps<"/market/[slug]">) {
  return (
    <Suspense fallback={null}>
      <GuestSeller params={params} />
    </Suspense>
  );
}
