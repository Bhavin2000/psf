import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { config } from "@/config/site";
import { getSite } from "@/lib/site";
import { getEvent } from "@/lib/content";
import { getEventStats } from "@/lib/event-stats";
import { rupees } from "@/lib/format";

const load = (f: string) => readFile(path.join(process.cwd(), "assets", "fonts", `plus-jakarta-sans-${f}-700-normal.woff`));

/** The square "I supported…" picture people post on WhatsApp and Instagram. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const site = await getSite();
  const event = await getEvent((await params).slug);
  if (!event) return new Response("Not found", { status: 404 });
  const [stats, latin, ext] = await Promise.all([getEventStats(event), load("latin"), load("latin-ext")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 88, background: "#1f6b45", color: "#fff", fontFamily: "J, X" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 38 }}>
          <div style={{ display: "flex", width: 84, height: 84, borderRadius: 24, background: "#fff", color: "#1f6b45", alignItems: "center", justifyContent: "center", fontSize: 34 }}>{site.initials}</div>
          {site.name}
        </div>
        <div style={{ display: "flex", fontSize: 92, lineHeight: 1.15 }}>{`I supported the ${event.title.en}, ${event.audience.en}.`}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 40 }}>
          <span style={{ color: "#d7ebdd" }}>{event.goal ? `${rupees(stats.raised)} of ${rupees(event.goal)} raised · join me` : `${rupees(stats.raised)} raised by ${stats.donors} people`}</span>
          <span>{config.url.replace(/^https?:\/\//, "")}</span>
        </div>
      </div>
    ),
    {
      width: 1080, height: 1080,
      fonts: [{ name: "J", data: latin, weight: 700 }, { name: "X", data: ext, weight: 700 }],
      headers: { "Content-Disposition": `attachment; filename="${event.slug}.png"`, "Cache-Control": "public, max-age=0, s-maxage=300" },
    },
  );
}
