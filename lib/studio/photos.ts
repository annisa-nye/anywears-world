export async function optimise(file: File): Promise<File> {
  if (!/\.(jpe?g|png|heic|heif)$/i.test(file.name) && !["image/jpeg", "image/png", "image/heic", "image/heif"].includes(file.type)) throw new Error(`${file.name}: unsupported format. Choose JPEG, PNG, HEIC or HEIF.`);
  let url = URL.createObjectURL(file);
  const canvas = document.createElement("canvas");
  try {
    const image = new Image(); image.src = url;
    try {
      // Safari can decode HEIC natively and the photo picker may already return JPEG bytes.
      await image.decode();
    } catch {
      try {
        const { heicTo } = await import("heic-to");
        const converted = await heicTo({ blob: file, type: "image/jpeg", quality: .92 });
        URL.revokeObjectURL(url);
        url = URL.createObjectURL(converted);
        image.src = url;
        await image.decode();
      } catch {
        throw new Error(`${file.name}: HEIC decoding failed. Retry this photo individually; other successfully added photos are retained.`);
      }
    }
    const ratio = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.round(image.naturalWidth * ratio); canvas.height = Math.round(image.naturalHeight * ratio);
    const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Image processing unavailable");
    ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    let blob: Blob | null = null;
    for (const quality of [.88, .8, .72, .64, .56]) {
      blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size <= 250000) break;
    }
    if (!blob || blob.size > 3000000) throw new Error("Photograph is too large after optimisation; try a smaller image");
    return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
  } finally { URL.revokeObjectURL(url); canvas.width = 0; canvas.height = 0; }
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
