import { renderVinted, listingSections, vintedTitle } from "./vinted";
export { vintedTitle } from "./vinted";
export const platforms = ["depop", "vinted", "facebook"] as const;
export type Platform = typeof platforms[number];
export type Product = { brandMode: string; model: string; care: string; facebookIntro: string; searchTerms: string; aesthetics: string; vintedIntro: string; style: string; sizingGroup: string; name: string; brand: string; size: string; category: string; colour: string; material: string; condition: string; details: string; measurements: string; notes: string; intro: string; keywords: string; price: number | null; cost: number | null };
export type Listing = { id: string; ref: string; url: string; modified: string; created: string; approved: boolean; product: Product; descriptions: Record<Platform, string>; statuses: Record<Platform, string>; photos: { name: string; url: string }[]; warnings: string[] };
export const emptyProduct: Product = { brandMode: "", model: "", care: "", facebookIntro: "", searchTerms: "", aesthetics: "", vintedIntro: "", style: "", sizingGroup: "", name: "", brand: "", size: "", category: "", colour: "", material: "", condition: "", details: "", measurements: "", notes: "", intro: "", keywords: "", price: null, cost: null };
export function validateProduct(input: unknown): Product {
  if (!input || typeof input !== "object") throw new Error("Invalid product");
  const result = { ...emptyProduct };
  for (const key of Object.keys(result) as (keyof Product)[]) {
    const raw = (input as Record<string, unknown>)[key];
    const value = raw === undefined && ["style", "sizingGroup", "vintedIntro", "brandMode", "model", "care", "facebookIntro", "searchTerms", "aesthetics"].includes(key) ? "" : raw;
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
// Approximate guide only: ASOS own-brand charts, checked 2026-12-14.
// https://www.asos.com/discover/size-charts/women/shoes/
// https://www.asos.com/discover/size-charts/men/shoes/
// https://www.asos.com/discover/size-charts/women/
export function sizeConversion(p: Product): string {
  const match = /^(EU|UK|US)\s*(\d+(?:\.\d+)?)$/i.exec(p.size.trim());
  if (!match || !p.sizingGroup) return "";
  const women = Array.from({length: 8}, (_, i) => [35+i, 2+i, 4+i]);
  const men = [[35.5,3,4],[37,4,5],[38,5,6],[39,6,7],[40.5,7,8],[41,7.5,8.5],[42,8,9],[42.5,8.5,9.5],[43,9,10],[44,9.5,10.5],[44.5,10,11],[45,10.5,11.5],[46,11,12],[47,12,13],[48,13,14],[49.5,14,15]];
  const clothing = Array.from({length:12}, (_, i) => [32+i*2,4+i*2,i===0?1:i*2]);
  const rows = p.sizingGroup === "women-shoes" ? women : p.sizingGroup === "men-shoes" ? men : p.sizingGroup === "women-clothing" ? clothing : [];
  const systems = ["EU", "UK", "US"];
  const row = rows.find(r => r[systems.indexOf(match[1].toUpperCase())] === Number(match[2]));
  return row ? "Approx. equivalents: " + systems.filter(x=>x!==match[1].toUpperCase()).map(x=>x+" "+row[systems.indexOf(x)]).join(" / ") + " (ASOS guide; brand fit varies)." : "";
}
export function render(p: Product, ref: string): Record<Platform, string> {
  const { facts, measurements, condition } = listingSections(p, p.intro);
  const fit = [p.size && `Tagged size: ${p.size}`, ...measurements].filter(Boolean);
  const tags = [...new Set(p.keywords.toLowerCase().split(/[,\n]/).map(t => t.replace(/[^a-z0-9]/g, "")).filter(Boolean))].slice(0, 5).map(t => `#${t}`).join(" ");
  const bullets = (v: string[]) => v.map(x => `• ${x}`).join("\n");
  const fb = listingSections(p, p.facebookIntro);
  const title = publicTitle(p);
  return {
    depop: `✿ ${ref} • ${title} ✿\n\n${p.intro}\n\n･:࿔ೃ⋆ ❀ ⋆ೃ࿔:･\n\n❀⋆ Details ⋆❀\n${bullets(facts)}\n\n❀⋆ Fit ⋆❀\n${bullets(fit)}\n\n❀⋆ Condition ⋆❀\n${bullets(condition)}\n\n💌 Packed with love by Anywears\n📦 Tracked AusPost shipping\n⚡ Ships same or next business day\n\n${tags}\n\n♡ Ref: ${ref}`,
    vinted: renderVinted(p).description,
    facebook: [p.facebookIntro, bullets([...fb.facts, ...fit, ...fb.condition]), p.price === null ? "" : `Price: $${p.price}`].filter(Boolean).join("\n\n"),
  };
}
export function validateApproval(listing: Listing) {
  for (const key of ["name", "condition"] as const) if (!listing.product[key].trim()) throw new Error(`Review ${key} before approving`);
  if (listing.product.price === null || !listing.photos.length) throw new Error("Price and photographs are required");
  const errors = qualityErrors(listing.product, listing.descriptions); if (errors.length) throw new Error(errors.join("; "));
  for (const platform of platforms) if (!listing.descriptions[platform].trim() || [...listing.descriptions[platform]].length >= 900) throw new Error(`${platform}: description must contain 1–899 characters, including title`);
}

export function publicTitle(p: Product): string {
  const segments = vintedTitle({ ...p, size: "" }).split(" | ");
  const knownBrand = p.brand && !/^(unknown|unbranded)$/i.test(p.brand);
  const name = segments[knownBrand ? 1 : 0] || p.name;
  return [knownBrand ? p.brand : "", p.colour.replace(/\b[a-z]/g, c => c.toUpperCase()), name].filter(Boolean).join(" ");
}
export function facebookTitle(p: Product) { return publicTitle(p) + (p.size ? ` – ${p.size}` : ""); }
export function qualityErrors(p: Product, descriptions: Record<Platform, string>): string[] {
  const errors: string[] = [];
  for (const platform of platforms) {
    const value = descriptions[platform];
    if (!value || [...value].length > 899) errors.push(`${platform}: maximum 899 characters`);
    if (/\\n|\n{3}|<[^>]+>/.test(value)) errors.push(`${platform}: invalid formatting`);
  }
  const tags = descriptions.depop.match(/#[a-z0-9]+/g) || [];
  if (tags.length !== 5 || new Set(tags).size !== 5) errors.push("Depop requires five unique lowercase hashtags");
  if (!p.intro.trim() || !p.vintedIntro.trim() || !p.facebookIntro.trim()) errors.push("Each platform requires original editorial copy");
  return errors;
}
