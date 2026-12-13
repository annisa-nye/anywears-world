/* eslint-disable @typescript-eslint/no-explicit-any */
export const source = () => process.env.NOTION_DATA_SOURCE_ID || "43335996-6a24-8135-9675-000b416bc308";
export const rich = (value: string) => Array.from({ length: Math.ceil(value.length / 1900) }, (_, i) => ({ type: "text", text: { content: value.slice(i * 1900, (i + 1) * 1900) } }));
export async function notion(path: string, body?: unknown, method?: string) {
  if (!process.env.NOTION_TOKEN) throw new Error("Notion is not configured");
  const form = body instanceof FormData;
  const response = await fetch(`https://api.notion.com/v1/${path}`, { method: method ?? (body ? "POST" : "GET"), cache: "no-store", signal: AbortSignal.timeout(45000), headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, "Notion-Version": "2025-09-03", ...(form ? {} : { "Content-Type": "application/json" }) }, body: body ? form ? body : JSON.stringify(body) : undefined });
  if (!response.ok) throw new Error(`Notion request failed (${response.status}). Retry to recover the same save.`);
  return response.json();
}
export async function schema() {
  const data = await notion(`data_sources/${source()}`);
  for (const [key, type] of Object.entries({ Ref: "rich_text", "Item Name": "title", Photo: "files", Description: "rich_text", Status: "status", "Studio Data": "rich_text" })) {
    if (data.properties[key]?.type !== type) throw new Error(`Inventory schema mismatch: ${key}`);
  }
  return data.properties;
}
export function newReference(value: unknown): asserts value is string {
  if (typeof value !== "string" || !/^AW-(?:\d{3,}|[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/i.test(value)) throw new Error("Use an inventory reference such as AW-365");
}
export async function findNew(ref: string, key?: string) {
  newReference(ref);
  if (/^AW-\d+$/.test(ref) && (!key || !/^AW-[a-f0-9-]{36}$/i.test(key))) throw new Error("Missing internal save identifier");
  const result = await notion(`data_sources/${source()}/query`, { filter: { property: "Ref", rich_text: { equals: ref } } });
  if (result.results.length > 1) throw new Error("Multiple records match this new reference. Stop and review in Notion.");
  const page = result.results[0];
  if (page) {
    const stored = (page.properties["Studio Data"]?.rich_text ?? []).map((x: any) => x.plain_text ?? x.text?.content ?? "").join("");
    const data = JSON.parse(stored || "{}");
    if (data.generator !== "minimal-v1" || (/^AW-\d+$/.test(ref) && data.key !== key)) throw new Error(`${ref} already belongs to another item. Use the next available reference; the existing record will not be changed.`);
  }
  return page;
}

export async function nextReference() {
  const properties = await schema();
  const property = encodeURIComponent(properties.Ref.id);
  let cursor: string | undefined; let highest = 0;
  do {
    const batch = await notion(`data_sources/${source()}/query?filter_properties=${property}`, { page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) });
    for (const row of batch.results) {
      const ref = (row.properties.Ref?.rich_text ?? []).map((x: any) => x.plain_text ?? x.text?.content ?? "").join("");
      const match = /^AW-(\d+)$/.exec(ref);
      if (match) highest = Math.max(highest, Number(match[1]));
    }
    cursor = batch.has_more ? batch.next_cursor : undefined;
  } while (cursor);
  return `AW-${String(highest + 1).padStart(3, "0")}`;
}
