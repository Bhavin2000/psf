import { eq, inArray } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { audit } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { session, user } from "@/lib/db/schema";
import { allow } from "@/lib/rate-limit";
import { hasSecret } from "@/lib/secret";
import { roles } from "@/lib/staff";

const check = async (req: Request) => {
  if (!(await allow("roles", 5))) return NextResponse.json({ error: "Too many tries. Wait a minute." }, { status: 429 });
  return hasSecret(req, process.env.ROLE_API_SECRET) ? null : NextResponse.json({ error: "Wrong or missing secret" }, { status: 401 });
};

/** The only way to change a role. Called from Postman, never from the site. */
export async function POST(req: Request) {
  const refused = await check(req);
  if (refused) return refused;
  const p = z.object({ email: z.email().toLowerCase(), role: z.enum(roles) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: `Send { "email": "…", "role": "${roles.join(" | ")}" }` }, { status: 400 });
  const { email, role } = p.data;
  const db = await getDb();
  const [who] = await db.select().from(user).where(eq(user.email, email));
  if (!who) return NextResponse.json({ error: "No account has this email. The person signs up on the site first." }, { status: 404 });
  await db.transaction(async (tx) => {
    await tx.update(user).set({ role }).where(eq(user.id, who.id));
    // Signed out everywhere, so the new role applies at once.
    await tx.delete(session).where(eq(session.userId, who.id));
    await audit(null, { action: "role", entity: "user", id: email, before: { role: who.role }, after: { role, ip: req.headers.get("fly-client-ip") ?? req.headers.get("x-forwarded-for") } }, tx);
  });
  return NextResponse.json({ email, role, previous: who.role });
}

export async function GET(req: Request) {
  const refused = await check(req);
  if (refused) return refused;
  return NextResponse.json(await (await getDb()).select({ email: user.email, name: user.name, role: user.role }).from(user).where(inArray(user.role, ["volunteer", "editor", "admin"])));
}
