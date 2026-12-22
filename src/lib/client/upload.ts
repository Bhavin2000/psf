"use client";

const LONG_SIDE = 2000;

/** Phone photos are 5–10 MB and carry the place they were taken. Redrawing makes them small and drops that. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const img = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, LONG_SIDE / Math.max(img.width, img.height));
    const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: blob.type }) : file;
  } catch { return file; }
}

/** Returns the address of the stored file, or throws with a sentence to show. */
export async function uploadFile(file: File): Promise<string> {
  const form = new FormData();
  form.set("file", await shrink(file));
  const res = await fetch("/api/uploads", { method: "POST", body: form }).catch(() => null);
  const data = (await res?.json().catch(() => null)) as { url?: string; error?: string } | null;
  if (!data?.url) throw new Error(data?.error ?? "The upload didn't go through. Check your connection.");
  return data.url;
}
