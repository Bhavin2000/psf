import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { AwsClient } from "aws4fetch";
import { isLocal } from "./env";

const types = { webp: "image/webp", jpg: "image/jpeg", png: "image/png", pdf: "application/pdf" } as const;
type Ext = keyof typeof types;
const folder = path.join(process.cwd(), ".data", "uploads");
export const MAX_BYTES = 10 * 1024 * 1024;

/** Decided from the file's first bytes. The name and type sent by the browser can lie. */
export function sniff(b: Uint8Array): Ext | null {
  const at = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && at(1, "PNG")) return "png";
  if (at(0, "RIFF") && at(8, "WEBP")) return "webp";
  if (at(0, "%PDF")) return "pdf";
  return null;
}

/** Cloudflare R2 when its keys are set, otherwise .data/uploads on this computer. */
export async function storeFile(bytes: Uint8Array<ArrayBuffer>, ext: Ext): Promise<string> {
  const name = `${randomUUID()}.${ext}`;
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = process.env;
  if (R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET && R2_PUBLIC_URL) {
    const r2 = new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: "s3", region: "auto" });
    const res = await r2.fetch(`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${name}`, { method: "PUT", body: bytes, headers: { "Content-Type": types[ext], "Cache-Control": "public, max-age=31536000, immutable" } });
    if (!res.ok) throw new Error(`R2 ${res.status}: ${await res.text()}`);
    return `${R2_PUBLIC_URL.replace(/\/$/, "")}/${name}`;
  }
  if (!isLocal) throw new Error("The R2_ variables are required in production.");
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, name), bytes);
  return `/api/media/${name}`;
}

export async function readLocalFile(name: string) {
  const m = /^[0-9a-f-]{36}\.(webp|jpg|png|pdf)$/.exec(name);
  if (!m) return null;
  try { return { bytes: await readFile(path.join(folder, name)), type: types[m[1] as Ext] }; } catch { return null; }
}
export const typeOf = (ext: Ext) => types[ext];
