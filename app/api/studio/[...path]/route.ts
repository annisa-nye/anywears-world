/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { renderVinted, validateVinted } from "@/lib/studio/vinted";
import { extractionInstructions, retainSellerFacts, writeEditorial } from "@/lib/studio/editorial";
import { facebookTitle } from "@/lib/studio/model";
import sharp from "sharp";
import { approvedOption } from "@/lib/studio/property-options";
import { authenticated, COOKIE } from "@/lib/studio/auth";
import { findNew, nextReference, newReference, notion, rich, schema, source } from "@/lib/studio/notion";
import { Listing, platforms, render, validateApproval, validateProduct } from "@/lib/studio/model";
export const maxDuration = 300;
const json = (value: unknown, status = 200) => NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
export async function POST(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  if (!authenticated(request.cookies.get(COOKIE)?.value)) return json({ error: "Please sign in again" }, 401);
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Invalid origin" }, 403);
  let createSubmitted = false;
  try {
    if (Number(request.headers.get("content-length")) > 3500000) throw new Error("Photographs exceed the 3 MB request limit. Remove some and retry.");
    const [route] = (await context.params).path;
    if (route === "reference") return json({ ref: await nextReference() });
    if (route === "generate") {
      if (!process.env.OPENAI_API_KEY) throw new Error("Set OPENAI_API_KEY in the Vercel project environment variables");
      const data = await request.formData(); const ref = data.get("ref"); newReference(ref);
      const product = validateProduct(JSON.parse(String(data.get("product"))));
      if (!product.brand.trim() && !["unknown", "unbranded"].includes(product.brandMode)) throw new Error("Enter a brand or choose Unknown / Unbranded.");
      if (!product.notes.trim() || product.price === null) throw new Error("Product notes and asking price are required.");
      const files = data.getAll("photos");
      if (!files.length || files.length > 12) throw new Error("Choose 1–12 photographs");
      const images = [];
      let total = 0;
      for (const file of files) {
        if (!(file instanceof File) || !["image/jpeg", "image/png"].includes(file.type)) throw new Error("Choose JPEG or PNG after conversion");
        total += file.size; if (total > 3000000) throw new Error("Photographs exceed 3 MB; remove some and retry");
        const bytes = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40000000 }).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
        images.push({ type: "input_image", image_url: `data:image/jpeg;base64,${bytes.toString("base64")}`, detail: "high" });
      }
      const fields = ["model", "care", "facebookIntro", "searchTerms", "aesthetics", "condition", "measurements", "sizingGroup", "vintedIntro", "style", "name", "brand", "size", "category", "colour", "material", "details", "intro", "keywords"];
      const response = await fetch("https://api.openai.com/v1/responses", { method: "POST", signal: AbortSignal.timeout(45000), headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", store: false,
        instructions: extractionInstructions,
        input: [{ role: "user", content: [{ type: "input_text", text: JSON.stringify({ brand: product.brand, brandMode: product.brandMode, size: product.size, sizingGroup: product.sizingGroup, measurements: product.measurements, condition: product.condition, notes: product.notes }) }, ...images] }],
        text: { format: { type: "json_schema", name: "product", strict: true, schema: { type: "object", additionalProperties: false, properties: { ...Object.fromEntries(fields.map(k => [k, { type: "string" }])), warnings: { type: "array", items: { type: "string" } } }, required: [...fields, "warnings"] } } } }) });
      if (!response.ok) {
        const failure = await response.json().catch(() => ({}));
        const code = failure.error?.code;
        const billingCodes = ["insufficient_quota", "credit_balance_exhausted", "organization_spend_limit_exceeded", "project_spend_limit_exceeded", "api_key_spend_limit_exceeded", "organization_usage_limit_exceeded", "billing_hard_limit_reached"];
        if (response.status === 429 && (billingCodes.includes(code) || failure.error?.type === "insufficient_quota")) {
          return json({ error: "OpenAI API credits or usage allowance are exhausted. Check billing and limits for the OpenAI project owning this API key. Retrying or signing in again will not fix this. Your photos and form are retained.", code: billingCodes.includes(code) ? code : "insufficient_quota" }, 429);
        }
        if (response.status === 429) {
          const delay = Number(response.headers.get("retry-after"));
          const seconds = Number.isFinite(delay) && delay > 0 ? Math.ceil(delay) : 60;
          return json({ error: `OpenAI temporarily rate-limited this request. Wait ${seconds} seconds before generating again. If it persists, check your OpenAI project’s model rate limits. Your photos and form are retained.`, code: "rate_limit", retryAfter: seconds }, 429);
        }
        throw new Error(response.status === 401 ? "The server’s OpenAI API key was rejected. Update OPENAI_API_KEY in Vercel and redeploy. Your form is retained." : `OpenAI request failed (HTTP ${response.status}). Your photos and form are retained.`);
      }
      const result = await response.json();
      const output = result.output?.flatMap((x: any) => x.content ?? []).filter((x: any) => x.type === "output_text").map((x: any) => x.text).join("");
      if (!output) throw new Error("No analysis returned. Retry generation.");
      const analysis = JSON.parse(output);
      for (const field of fields) if (typeof analysis[field] !== "string" || analysis[field].length > 4000) throw new Error("AI output needs regeneration");
      const extracted = validateProduct({ ...product, ...Object.fromEntries(fields.map(k => [k, analysis[k]])) });
      const retained = retainSellerFacts(product, extracted);
      const generated = await writeEditorial(retained.product, ref);
      return json({ templateVersion: 3, facebookTitle: facebookTitle(generated), vintedTitle: renderVinted(generated).title, product: generated, descriptions: render(generated, ref), warnings: [...(Array.isArray(analysis.warnings) ? analysis.warnings : []), ...retained.warnings] });
    }
    if (route === "save") {
      const body = await request.json(); newReference(body.ref);
      const existing = await findNew(body.ref, body.key);
      if (existing) return json({ id: existing.id, url: existing.url });
      const product = validateProduct(body.product);
      const descriptions = Object.fromEntries(platforms.map(p => {
        if (typeof body.descriptions?.[p] !== "string") throw new Error("Invalid descriptions");
        return [p, body.descriptions[p]];
      })) as Listing["descriptions"];
      if (!Number.isInteger(body.photoCount) || body.photoCount < 1 || body.photoCount > 12) throw new Error("Choose 1–12 photographs");
      validateVinted(body.vintedTitle, descriptions.vinted);
      validateApproval({ product, descriptions, photos: Array(body.photoCount).fill({}) } as Listing);
      if (body.reconcile) { createSubmitted = true; throw new Error("The previous create has not been confirmed. Retry recovery later or inspect Notion. A second record will not be created."); }
      const properties = await schema();
      const patch: any = { Ref: { rich_text: rich(body.ref) }, "Item Name": { title: rich(product.name) }, "Cost Price": { number: product.cost }, "Listed Price": { number: product.price }, Size: { rich_text: rich(product.size) }, Description: { rich_text: rich(platforms.map(p => `${p.toUpperCase()}\n${p === "facebook" ? facebookTitle(product) + "\n\n" : ""}${descriptions[p]}`).join("\n\n")) }, Status: { status: { name: "Draft" } }, "Studio Data": { rich_text: rich(JSON.stringify({ generator: "minimal-v1", key: body.key, product, descriptions, templateVersion: 3, facebook: { title: facebookTitle(product), description: descriptions.facebook }, vinted: { version: 3, title: body.vintedTitle, description: descriptions.vinted }, photoCount: body.photoCount })) } };
      const review: string[] = ["Photograph synchronisation pending."];
      for (const [key, field] of [["Brand", "brand"], ["Category", "category"], ["Condition", "condition"]] as const) {
        const name = approvedOption(key, product[field], (properties[key]?.select?.options ?? []).map((x: any) => x.name));
        if (name) patch[key] = { select: { name } };
        else review.push(`${key} needs review: ${product[field] || "not supplied"}.`);
      }
      for (const key of ["Facebook Status", "Vinted Status"]) {
        if (!properties[key]?.select?.options?.some((x: any) => x.name === "Not listed")) throw new Error(`Inventory schema mismatch: ${key}`);
        patch[key] = { select: { name: "Not listed" } };
      }
      patch["Review Notes"] = { rich_text: rich(review.join(" ")) };
      createSubmitted = true;
      const created = await notion("pages", { parent: { data_source_id: source() }, properties: patch });
      return json({ id: created.id, url: created.url });
    }
    if (route === "upload") {
      const data = await request.formData(); const ref = data.get("ref"); newReference(ref);
      const file = data.get("photo");
      if (!(file instanceof File) || file.size > 3000000 || file.type !== "image/jpeg") throw new Error("Upload one compressed JPEG at a time");
      const bytes = Buffer.from(await file.arrayBuffer());
      const metadata = await sharp(bytes, { limitInputPixels: 40000000 }).metadata();
      if (metadata.format !== "jpeg" || Math.max(metadata.width ?? 0, metadata.height ?? 0) > 2048) throw new Error("Photo must be compressed before saving");
      const name = `${createHash("sha256").update(bytes).digest("hex")}.jpg`;
      const page = await findNew(ref, String(data.get("key") || "")); if (!page) throw new Error("Save the record first");
      if (page.properties.Photo.files.some((x: any) => x.name === name)) return json({ ok: true });
      const upload = await notion("file_uploads", { mode: "single_part", filename: name, content_type: "image/jpeg" });
      const form = new FormData(); form.set("file", new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }), name);
      const sent = await notion(`file_uploads/${upload.id}/send`, form); if (sent.status !== "uploaded") throw new Error("Upload not confirmed; retry save");
      const fresh = await findNew(ref, String(data.get("key") || "")); const files = fresh.properties.Photo.files;
      if (!files.some((x: any) => x.name === name)) await notion(`pages/${fresh.id}`, { properties: { Photo: { files: [...files, { name, type: "file_upload", file_upload: { id: upload.id } }] } }, ...(!files.length ? { cover: { type: "file_upload", file_upload: { id: upload.id } } } : {}) }, "PATCH");
      return json({ ok: true });
    }
    if (route === "finish") {
      const { ref, names, key } = await request.json(); newReference(ref);
      const page = await findNew(ref, key); if (!page) throw new Error("Record not found");
      if (!Array.isArray(names) || !names.length || names.some(n => !page.properties.Photo.files.some((f: any) => f.name === n))) throw new Error("Some photographs are not yet saved. Retry save.");
      for (const key of ["Brand", "Category", "Condition", "Facebook Status", "Vinted Status"]) {
        if (!page.properties[key]?.select?.name) throw new Error(`Product saved to Notion, but ${key} needs review. Your photographs and approved information are retained.`);
      }
      if (["Draft", "Ready to list"].includes(page.properties.Status?.status?.name)) {
        await notion(`pages/${page.id}`, { properties: { Status: { status: { name: "Ready to list" } } } }, "PATCH");
      }
      return json({ url: page.url });
    }
    return json({ error: "Not found" }, 404);
  } catch (error) { return json({ error: error instanceof Error ? error.message : "Request failed. Retry without resetting the form.", createSubmitted }, 400); }
}
