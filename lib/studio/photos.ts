export async function optimise(file: File): Promise<File> {
  if (!/\.(jpe?g|png|heic|heif)$/i.test(file.name) && !["image/jpeg", "image/png", "image/heic", "image/heif"].includes(file.type)) throw new Error(`${file.name}: unsupported format. Choose JPEG, PNG, HEIC or HEIF.`);
  let source: Blob = file;
  if (/\.(heic|heif)$/i.test(file.name) || /image\/hei[cf]/.test(file.type)) {
    try {
      const { default: convert } = await import("heic2any");
      const converted = await convert({ blob: file, toType: "image/jpeg", quality: .92 });
      source = Array.isArray(converted) ? converted[0] : converted;
    } catch {
      // Safari may decode formats newer than the fallback library supports.
      source = file;
    }
  }
  const url = URL.createObjectURL(source);
  try {
    const image = new Image(); image.src = url;
    try { await image.decode(); } catch { throw new Error(`${file.name}: this browser could not decode the photograph. Export it as JPEG and retry; your saved photographs are safe.`); }
    const ratio = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas"); canvas.width = Math.round(image.naturalWidth * ratio); canvas.height = Math.round(image.naturalHeight * ratio);
    const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Image processing unavailable");
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    let blob: Blob | null = null;
    for (const quality of [.88, .8, .72, .64, .56]) {
      blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= 250000) break;
    }
    if (!blob || blob.size > 3000000) throw new Error("Photograph is too large after optimisation; try a smaller image");
    return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
  } finally { URL.revokeObjectURL(url); }
}

export async function photoQueue(id: string, files?: File[]): Promise<File[]> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("anywears-upload-recovery", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result); request.onerror = () => reject(new Error("Cannot store upload recovery data; check available iPhone storage"));
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("photos", files ? "readwrite" : "readonly");
      const request = files ? tx.objectStore("photos").put(files, id) : tx.objectStore("photos").get(id);
      tx.oncomplete = () => resolve(files ?? request.result ?? []);
      tx.onerror = () => reject(new Error("Could not save pending photographs on this device"));
      tx.onabort = () => reject(new Error("Upload recovery storage was interrupted"));
    });
  } finally { db.close(); }
}
