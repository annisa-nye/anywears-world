"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { emptyProduct, Listing, platforms, Product, render, facebookTitle, validateApproval } from "@/lib/studio/model";
import { optimise, photoQueue } from "@/lib/studio/photos";
import { renderVinted, validateVinted } from "@/lib/studio/vinted";
import s from "./studio.module.css";
type Draft = { templateVersion?: number; facebookTitle?: string; vintedTitle?: string; ref: string; key?: string; product: Product; descriptions: Listing["descriptions"]; warnings: string[]; attempted: boolean; saved: string };
const fresh = (): Draft => ({ ref: `AW-${crypto.randomUUID()}`, product: { ...emptyProduct }, descriptions: { depop: "", vinted: "", facebook: "" }, warnings: [], attempted: false, saved: "" });
async function api(path: string, body: unknown) {
  const response = await fetch(`/api/studio/${path}`, { method: "POST", headers: body instanceof FormData ? {} : { "Content-Type": "application/json" }, body: body instanceof FormData ? body : JSON.stringify(body) });
  const data = await response.json(); if (!response.ok) throw Object.assign(new Error(data.error || "Request failed"), { createSubmitted: data.createSubmitted }); return data;
}
export default function Studio() {
  const [draft, setDraft] = useState<Draft | null>(null), [photos, setPhotos] = useState<File[]>([]), [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState(""), [error, setError] = useState("");
  useEffect(() => { Promise.resolve().then(async () => { const saved = localStorage.getItem("studio-generator"); let restored: Draft = saved ? JSON.parse(saved) : fresh();
      if (!/^AW-\d{3,}$/.test(restored.ref) && !restored.attempted && !restored.saved) {
        const { ref } = await api("reference", {});
        restored = { ...restored, key: restored.key || restored.ref, ref, descriptions: Object.fromEntries(platforms.map(p => [p, restored.descriptions[p].replaceAll(restored.ref, ref)])) as Listing["descriptions"] };
        localStorage.setItem("studio-generator", JSON.stringify(restored));
      }
      restored.product = { ...emptyProduct, ...restored.product }; setDraft(restored); const files = await photoQueue("minimal-generator"); setPhotos(files); setPreviews(files.map(p => URL.createObjectURL(p))); }).catch(() => setError("Could not restore this device’s draft. Please reload.")); }, []);
  useEffect(() => () => previews.forEach(u => URL.revokeObjectURL(u)), [previews]);
  function update(value: Draft) { localStorage.setItem("studio-generator", JSON.stringify(value)); setDraft(value); }
  async function run(work: () => Promise<void>) { setBusy(true); setError(""); try { await work(); } catch (e) { setMessage(""); setError(e instanceof Error ? e.message : "Please retry"); } finally { setBusy(false); } }
  async function setFiles(files: File[]) { await photoQueue("minimal-generator", files); setPhotos(files); setPreviews(files.map(p => URL.createObjectURL(p))); }
  async function add(files: File[]) {
    if (photos.length + files.length > 12) throw new Error("Choose up to 12 photographs per listing");
    let next = [...photos];
    const failures: string[] = [];
    for (const file of files) {
      setMessage(`Compressing ${file.name}…`);
      try { next = [...next, await optimise(file)]; await setFiles(next); }
      catch (error) { failures.push(error instanceof Error ? error.message : `${file.name}: could not add photograph`); }
    }
    setMessage(`${next.length - photos.length} photographs added. Nothing has been saved to Notion yet.`);
    if (failures.length) throw new Error(failures.join("\n"));
  }
  async function generate() {
    if (!draft) return;
    if (!photos.length) throw new Error("Add photographs first");
    if (!draft.product.brand.trim() && !["unknown", "unbranded"].includes(draft.product.brandMode)) throw new Error("Enter a brand or choose Unknown / Unbranded.");
    if (!draft.product.notes.trim() || draft.product.price === null) throw new Error("Add product notes and an asking price.");
    if (photos.reduce((sum, p) => sum + p.size, 0) > 3000000) throw new Error("Selected photos exceed 3 MB. Remove a few and generate again.");
    setMessage("Analysing your photographs…");
    const body = new FormData(); body.set("ref", draft.ref); body.set("product", JSON.stringify(draft.product)); photos.forEach(p => body.append("photos", p));
    const result = await api("generate", body); update({ ...draft, ...result }); setMessage("Descriptions generated. Review the facts and copy before saving.");
  }
  async function save() {
    if (!draft) return;
    if (!draft.attempted) validateVinted(draft.vintedTitle || "", draft.descriptions.vinted);
    if (!draft.attempted) validateApproval({ product: draft.product, descriptions: draft.descriptions, photos: photos.map(p => ({ name: p.name, url: "" })) } as Listing);
    await navigator.locks.request(`studio-save-${draft.ref}`, async () => {
      const persisted = JSON.parse(localStorage.getItem("studio-generator") || "null") as Draft | null;
      const reconcile = persisted?.ref === draft.ref ? persisted.attempted : draft.attempted;
      update({ ...draft, attempted: true });
      setMessage(reconcile ? "Recovering the same Notion save…" : "Creating your approved record…");
      try { await api("save", { ...draft, reconcile, photoCount: photos.length }); }
      catch (error) { if (!reconcile && error instanceof Error && "createSubmitted" in error && error.createSubmitted === false) update({ ...draft, attempted: false }); throw error; }
      const names: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        setMessage(`Saving photograph ${i + 1} of ${photos.length}…`);
        const bytes = await photos[i].arrayBuffer(); const digest = await crypto.subtle.digest("SHA-256", bytes);
        names.push(Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("") + ".jpg");
        const data = new FormData(); data.set("ref", draft.ref); data.set("key", draft.key || draft.ref); data.set("photo", photos[i]); await api("upload", data);
      }
      const result = await api("finish", { ref: draft.ref, key: draft.key, names }); update({ ...draft, attempted: true, saved: result.url }); setMessage("Saved to Notion with native photographs. Ready to list.");
    });
  }
  function edit(key: keyof Product, value: string) { if (draft) update({ ...draft, product: { ...draft.product, [key]: key === "cost" || key === "price" ? value === "" ? null : Number(value) : value } }); }
  if (!draft) return <main className={s.studio}><p>{error || "Opening Studio…"}</p></main>;
  const hasCopy = !!draft.descriptions.depop;
  return <main className={s.studio}><p className={s.muted}>ANYWEARS / LISTING STUDIO</p><h1>List your next find.</h1><p>Photograph. Review. Save to Notion.</p>{message && <p role="status" aria-live="polite" className={s.status}>{message}</p>}{error && <p role="alert" className={s.error}>{error} {error.startsWith("Please sign in") && <a href="/studio/login">Sign in</a>}</p>}
    <fieldset disabled={busy || draft.attempted}><h2>01 / Photographs</h2><label>Choose photographs<input type="file" multiple accept="image/jpeg,image/png,image/heic,image/heif,.heic,.heif" onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ""; void run(() => add(files)); }} /></label><label>Use camera<input type="file" accept="image/*" capture="environment" onChange={e => { const files = Array.from(e.target.files || []); e.target.value = ""; void run(() => add(files)); }} /></label><div className={s.photos}>{previews.map((url, i) => <div key={url}><img src={url} alt={`Product photograph ${i + 1}`} /><button onClick={() => run(() => setFiles(photos.filter((_, n) => n !== i)))}>Remove photo {i + 1}</button></div>)}</div>
      <h2>02 / Your details</h2><div className={s.grid}>{(["cost", "price"] as const).map(key => <label key={key}>{key === "cost" ? "Purchase cost (private, AUD)" : "Desired selling price (AUD)"}<input type="number" min="0" step="0.01" inputMode="decimal" value={draft.product[key] ?? ""} onChange={e => edit(key, e.target.value)} /></label>)}</div><label>Brand<select value={draft.product.brandMode || "confirmed"} onChange={e => update({ ...draft, product: { ...draft.product, brandMode: e.target.value, brand: e.target.value === "unbranded" ? "Unbranded" : "" } })}><option value="confirmed">Enter brand</option><option value="unknown">Unknown — needs review</option><option value="unbranded">Unbranded</option></select></label>{!["unknown", "unbranded"].includes(draft.product.brandMode) && <label>Seller-confirmed brand<input value={draft.product.brand} onChange={e => edit("brand", e.target.value)} placeholder="For example: Lacoste" /></label>}<label>Product notes<textarea value={draft.product.notes} onChange={e => edit("notes", e.target.value)} placeholder={"Size:\nMaterial:\nCondition / flaws:\nMeasurements:\nProduct care:\nOther details:"} /></label><button className={s.primary} onClick={() => run(generate)}>{hasCopy ? "Regenerate from photographs" : "Generate listings"}</button>
      {hasCopy && <><h2>03 / Review your listings</h2>{draft.warnings.length > 0 && <ul className={s.error}>{draft.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>}<button onClick={() => update({ ...draft, vintedTitle: renderVinted(draft.product).title, descriptions: { ...draft.descriptions, vinted: renderVinted(draft.product).description } })}>Update Vinted title &amp; description from facts</button><p>Confirm labels, materials, condition and shipping promises. Unknown details must stay unknown.</p><details><summary>Review product facts</summary>{(["name", "brand", "style", "category", "colour", "material", "size", "sizingGroup", "measurements", "condition", "care", "details", "intro", "vintedIntro", "facebookIntro", "keywords"] as const).map(key => <label key={key}>{key[0].toUpperCase() + key.slice(1)}<input value={draft.product[key]} onChange={e => edit(key, e.target.value)} /></label>)}<button onClick={() => update({ ...draft, templateVersion: 3, facebookTitle: facebookTitle(draft.product), vintedTitle: renderVinted(draft.product).title, descriptions: render(draft.product, draft.ref) })}>Apply edited facts to descriptions</button></details></>}
    </fieldset>
    {hasCopy && <>{platforms.map(platform => <section key={platform}><h2>{platform === "facebook" ? "Facebook Marketplace" : platform[0].toUpperCase() + platform.slice(1)}</h2>{platform === "vinted" && <><label>Vinted title<input disabled={busy || draft.attempted} value={draft.vintedTitle ?? ""} onChange={e => update({ ...draft, vintedTitle: e.target.value, descriptions: { ...draft.descriptions, vinted: draft.descriptions.vinted.startsWith((draft.vintedTitle || "") + "\n\n") ? e.target.value + draft.descriptions.vinted.slice((draft.vintedTitle || "").length) : draft.descriptions.vinted } })} /></label><p>{[...(draft.vintedTitle ?? "")].length} / 100 characters</p><button onClick={() => run(async () => { await navigator.clipboard.writeText(draft.vintedTitle ?? ""); setMessage("Vinted title copied"); })}>Copy title</button></>}{platform === "facebook" && <><p>{draft.facebookTitle || facebookTitle(draft.product)}</p><button onClick={() => run(async () => { await navigator.clipboard.writeText(draft.facebookTitle || facebookTitle(draft.product)); setMessage("Facebook title copied"); })}>Copy title</button></>}<label>{platform} description<textarea disabled={busy || draft.attempted} className={s.description} value={draft.descriptions[platform]} onChange={e => update({ ...draft, descriptions: { ...draft.descriptions, [platform]: e.target.value } })} /></label><p className={s.muted}>{[...draft.descriptions[platform]].length} / 899 characters{platform === "vinted" ? " including title" : " including title"}</p><button onClick={() => run(async () => { await navigator.clipboard.writeText(draft.descriptions[platform]); setMessage(`${platform} description copied`); })}>Copy description</button></section>)}<p className={s.muted}>Reference: {draft.ref}</p>{!draft.saved && <button className={s.primary} disabled={busy} onClick={() => run(save)}>{draft.attempted ? "Retry the same save" : "Approve & save to Notion"}</button>}</>}
    {!draft.attempted && <button disabled={busy} onClick={() => run(async () => { if (!window.confirm("Start a new listing? This replaces the current device draft and photographs.")) return; const next = fresh(); const { ref } = await api("reference", {}); await setFiles([]); update({ ...next, key: next.ref, ref }); setMessage(""); })}>New listing</button>}
    {draft.saved && <><p><a href={draft.saved} target="_blank" rel="noreferrer">Open saved record in Notion ↗</a></p><button disabled={busy} onClick={() => run(async () => { const next = fresh(); const { ref } = await api("reference", {}); await setFiles([]); update({ ...next, key: next.ref, ref }); setMessage(""); })}>Create another listing</button></>}
  </main>;
}
