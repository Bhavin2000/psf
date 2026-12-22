import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { config } from "@/config/site";
import { getSite } from "@/lib/site";
import en from "@/messages/en.json";

const load = (f: string) => readFile(path.join(process.cwd(), "assets", "fonts", `plus-jakarta-sans-${f}-700-normal.woff`));

/** The picture WhatsApp and Facebook show for pages without a photo of their own. */
export async function GET() {
  const [site, latin, ext] = await Promise.all([getSite(), load("latin"), load("latin-ext")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#1f6b45", color: "#fff", fontFamily: "J, X" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 40 }}>
          <div style={{ display: "flex", width: 84, height: 84, borderRadius: 24, background: "#fff", color: "#1f6b45", alignItems: "center", justifyContent: "center", fontSize: 34 }}>{site.initials}</div>
          {site.name}
        </div>
        <div style={{ display: "flex", fontSize: 80, lineHeight: 1.15 }}>{`${en.meta.tagline}.`}</div>
        <div style={{ display: "flex", fontSize: 32, color: "#d7ebdd" }}>{config.url.replace(/^https?:\/\//, "")}</div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "J", data: latin, weight: 700 }, { name: "X", data: ext, weight: 700 }], headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } },
  );
}
