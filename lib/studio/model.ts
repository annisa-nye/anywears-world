export const platforms = ["depop", "vinted", "facebook"] as const;
export type Platform = typeof platforms[number];
export type Product = { name: string; brand: string; size: string; category: string; colour: string; material: string; condition: string; details: string; measurements: string; notes: string; intro: string; keywords: string; price: number | null; cost: number | null };
export type Listing = { id: string; ref: string; url: string; modified: string; created: string; approved: boolean; product: Product; descriptions: Record<Platform, string>; statuses: Record<Platform, string>; photos: { name: string; url: string }[]; warnings: string[] };
export const emptyProduct: Product = { name: "", brand: "", size: "", category: "", colour: "", material: "", condition: "", details: "", measurements: "", notes: "", intro: "", keywords: "", price: null, cost: null };
export function validateProduct(input: unknown): Product {
  if (!input || typeof input !== "object") throw new Error("Invalid product");
  const result = { ...emptyProduct };
  for (const key of Object.keys(result) as (keyof Product)[]) {
    const value = (input as Record<string, unknown>)[key];
    if (key === "price" || key === "cost") {
      if (value !== null && (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1000000)) throw new Error(`Invalid ${key}`);
      result[key] = value as number | null;
    } else {
      if (typeof value !== "string" || value.length > 4000) throw new Error(`Invalid ${key}`);
      result[key] = value;
    }
  }
  return result;
}
export function render(p: Product, ref: string): Record<Platform, string> {
  const facts = [p.material, ...p.details.split("\n")].filter(Boolean);
  const fit = [p.size && `Tagged size: ${p.size}`, p.measurements].filter(Boolean);
  const tags = [...new Set(p.keywords.toLowerCase().split(/[,\n]/).map(t => t.replace(/[^a-z0-9]/g, "")).filter(Boolean))].slice(0, 5).map(t => `#${t}`).join(" ");
  const bullets = (v: string[]) => v.map(x => `• ${x}`).join("\n");
  return {
    depop: `✿ ${ref} • ${p.name} ✿\n\n${p.intro}\n\n･:࿔ೃ⋆ ❀ ⋆ೃ࿔:･\n\n❀⋆ Details ⋆❀\n${bullets(facts)}\n\n❀⋆ Fit ⋆❀\n${bullets(fit)}\n\n❀⋆ Condition ⋆❀\n• ${p.condition}\n\n💌 Packed with love by Anywears\n📦 Tracked AusPost shipping\n⚡ Ships same or next business day\n\n${tags}\n\n♡ Ref: ${ref}`,
    vinted: `${p.name}\n\n${[...facts, ...fit, `Condition: ${p.condition}`].join("\n")}`,
    facebook: `${p.name}\n\n${p.price === null ? "" : `AUD $${p.price}\n`}${facts.join(" ")}\n${fit.join(" · ")}\nCondition: ${p.condition}`,
  };
}
export function validateApproval(listing: Listing) {
  for (const key of ["name", "condition"] as const) if (!listing.product[key].trim()) throw new Error(`Review ${key} before approving`);
  if (listing.product.price === null || !listing.photos.length) throw new Error("Price and photographs are required");
  for (const platform of platforms) if (!listing.descriptions[platform].trim() || [...listing.descriptions[platform]].length >= 900) throw new Error(`${platform}: description must contain 1–899 characters, including title`);
}
