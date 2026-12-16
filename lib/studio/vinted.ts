import type { Product } from "./model";

export const vintedTemplate = { version: 2, titleMax: 100, descriptionMax: 899, preferredDescription: [300, 500] } as const;
const clean = (s: string) => s.replace(/^[•*-]\s*/, "").replace(/\s+/g, " ").trim();
const key = (s: string) => clean(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const unique = (values: string[]) => [...new Map(values.filter(Boolean).map(s => [key(s), clean(s)])).values()];
const titleCase = (s: string) => s.replace(/\b[a-z]/g, c => c.toUpperCase());
const lines = (s: string) => s.split(/\n/).map(clean).filter(Boolean);
const isMeasurement = (s: string) => /\d\s*(?:cm|mm|inches|inch|\")\b/i.test(s);
const isCondition = (s: string) => /\b(wear|worn|polished|cleaned|washed|stain|mark|scratch|scuff|damage|flaw|condition)\b/i.test(s);
const covered = (fact: string, text: string) => {
  const words = fact.toLowerCase().replace(/soles/g, "sole").match(/[a-z0-9]+/g) ?? [];
  const target = text.toLowerCase().replace(/italian[ -]made/g, "made in italy").replace(/soles/g, "sole");
  return words.filter(w => !["on", "in", "the", "a", "with", "and"].includes(w)).every(w => target.includes(w));
};

export function vintedTitle(p: Product): string {
  let name = clean(p.name || p.style || p.category).replace(/\|/g, " ");
  for (const value of [p.brand, p.colour]) {
    if (!value.trim()) continue;
    const escaped = value.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    name = name.replace(new RegExp(`\\b${escaped}\\b`, "ig"), " ");
  }
  if (p.material && !name.toLowerCase().includes(p.material.toLowerCase())) name = `${p.material} ${name}`;
  const gender = p.sizingGroup.startsWith("women") ? "Womens" : p.sizingGroup.startsWith("men") ? "Mens" : p.sizingGroup.startsWith("unisex") ? "Unisex" : "";
  return unique([clean(p.brand), titleCase(clean(name)), titleCase(clean(p.colour)), p.size.trim() ? clean(`${gender} ${p.size}`) : ""]).join(" | ");
}

export function renderVinted(p: Product): { title: string; description: string } {
  const measurements = unique(lines(p.measurements));
  const details = lines(p.details);
  for (const detail of details.filter(isMeasurement)) {
    const numbers = detail.match(/\d+(?:\.\d+)?/g)?.join(",");
    const labels = detail.toLowerCase().match(/heel|height|waist|chest|bust|length|inseam|shoulder|sleeve|width|depth/g) ?? [];
    if (!measurements.some(m => m.match(/\d+(?:\.\d+)?/g)?.join(",") === numbers && labels.some(label => m.toLowerCase().includes(label)))) measurements.push(detail);
  }
  const condition = unique([clean(p.condition), ...details.filter(isCondition).filter(d => !covered(d, p.condition))]).join(". ").replace(/\.\./g, ".");
  // Keep condition and measurements in their dedicated sections, never in editorial copy.
  const intro = (p.vintedIntro || p.intro).split(/(?<=[.!?])\s+/).filter(s => !isCondition(s) && !isMeasurement(s) && key(s) !== key(p.name)).slice(0, 2).join(" ").trim();
  const facts = unique([p.material, ...details.filter(d => !isMeasurement(d) && !isCondition(d))])
    .filter(d => !covered(d, intro) && key(d) !== key(p.size));
  const section = (heading: string, values: string[]) => values.length ? `${heading}:\n${values.map(v => `• ${v}`).join("\n")}` : "";
  const description = [intro, section("Details", facts), section("Size & Measurements", unique([p.size, ...measurements])), condition && `Condition:\n${condition}`].filter(Boolean).join("\n\n");
  return { title: vintedTitle(p), description };
}

export function validateVinted(title: string, description: string) {
  if (typeof title !== "string" || title.trim().length < 5 || [...title].length > vintedTemplate.titleMax) throw new Error(`Vinted title must contain 5–${vintedTemplate.titleMax} characters; edit the title without removing verified facts from the description.`);
  if (!description.trim() || [...description].length > vintedTemplate.descriptionMax) throw new Error("Vinted description must contain 1–899 characters. Retain measurements and condition disclosures when editing.");
  if (/\n{3}|\\n/.test(description)) throw new Error("Vinted description needs real line breaks and one blank line between sections.");
}
