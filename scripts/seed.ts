/**
 * Adds demo accounts (donor, admin, editor, field volunteer), some donations and pledges, and made-up visits,
 * plus made-up drives and stories, so that every page has something to show. `npm run db:clean` removes it all.
 * Local embedded database only. Stop `npm run dev` first: the embedded database allows one process at a time.
 */
import { randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { eq, inArray, sql } from "drizzle-orm";
import { defaultSite } from "../src/config/site";
import { demoEvents, demoPoll } from "../src/content/demo/events";
import { demoPosts } from "../src/content/demo/posts";
import { demoSite } from "../src/content/demo/site";
import { getDb } from "../src/lib/db";
import { account, analyticsEvents, celebrationRequests, contactMessages, contentEvents, contentPolls, contentPosts, dailyStats, donations, itemPledges, settings, user, volunteerSignups } from "../src/lib/db/schema";

const EMAIL = "rahul.s@example.com";
const PASSWORD = "demo-donor-1";
const TEAM = [["Asha Patil", "admin@example.com", "admin"], ["Neha Joshi", "editor@example.com", "editor"], ["Ravi More", "field@example.com", "volunteer"]] as const;
const TEAM_PASSWORD = "demo-team-1";

async function main() {
  if (process.env.DATABASE_URL) throw new Error("Refusing to add demo data to a real database (DATABASE_URL is set).");
  const db = await getDb();

  // Demo drives and stories. Anything you changed yourself stays as it is; only untouched starter drafts are replaced.
  for (const e of demoEvents) await db.insert(contentEvents).values({ slug: e.slug, status: e.status, date: e.date, data: e }).onConflictDoUpdate({ target: contentEvents.slug, set: { status: e.status, date: e.date, data: e }, setWhere: eq(contentEvents.status, "draft") });
  await db.insert(contentPosts).values(demoPosts.map((p) => ({ slug: p.slug, status: "published" as const, publishAt: new Date(`${p.date}T00:00:00+05:30`), data: p }))).onConflictDoNothing();
  await db.insert(contentPolls).values({ id: demoPoll.id, status: "open", data: demoPoll }).onConflictDoNothing();
  const [site] = await db.select().from(settings).where(eq(settings.key, "site"));
  if ((site?.value as { name?: string } | undefined)?.name === defaultSite.name) await db.update(settings).set({ value: demoSite }).where(eq(settings.key, "site"));

  await db.delete(donations).where(eq(donations.donorEmail, EMAIL));
  await db.delete(itemPledges).where(eq(itemPledges.email, EMAIL));
  await db.delete(user).where(eq(user.email, EMAIL));

  const [u] = await db.insert(user).values({ id: randomUUID(), name: "Rahul Sharma", email: EMAIL, emailVerified: true, city: "Virar", phone: "9800000000", createdAt: new Date("2026-08-10") }).returning();
  await db.insert(account).values({ id: randomUUID(), userId: u.id, accountId: u.id, providerId: "credential", password: await hashPassword(PASSWORD) });

  const gift = (amount: number, eventSlug: string, on: string) => {
    const at = new Date(`${on}T12:00:00+05:30`), id = randomUUID();
    return { id, userId: u.id, donorName: "Rahul Sharma", donorEmail: EMAIL, amountPaise: amount * 100, eventSlug, city: "Virar", status: "paid" as const, method: "test", isTest: true, rzpOrderId: `test_${id}`, receiptNo: `TEST-${id.slice(0, 8).toUpperCase()}`, trackToken: randomBytes(24).toString("base64url"), createdAt: at, paidAt: at };
  };
  await db.insert(donations).values([gift(1000, "monsoon-relief", "2026-08-10"), gift(2300, "diwali-ration-drive", "2026-11-02"), gift(1000, "school-kit-drive", "2026-12-21")]);
  const groupId = randomUUID();
  await db.insert(itemPledges).values([{ itemKey: "notebooks", qty: 10 }, { itemKey: "pencil-boxes", qty: 5 }].map((i) => ({ ...i, groupId, userId: u.id, name: "Rahul Sharma", email: EMAIL, phone: "9800000000", eventSlug: "school-kit-drive", mode: "dropoff" as const })));
  await db.insert(volunteerSignups).values([
    { userId: u.id, eventSlug: "school-kit-drive", roles: ["pack"], shift: "full" },
    { userId: u.id, eventSlug: "diwali-ration-drive", roles: ["pack"], shift: "full", status: "attended" },
  ]);

  // The team
  await db.delete(user).where(inArray(user.email, TEAM.map(([, email]) => email)));
  const ids: Record<string, string> = {};
  for (const [name, email, role] of TEAM) {
    const id = (ids[role] = randomUUID());
    await db.insert(user).values({ id, name, email, role, emailVerified: true, city: "Virar" });
    await db.insert(account).values({ id: randomUUID(), userId: id, accountId: id, providerId: "credential", password: await hashPassword(TEAM_PASSWORD) });
  }
  await db.delete(itemPledges).where(eq(itemPledges.email, "meera.k@example.com"));
  await db.insert(itemPledges).values({ itemKey: "school-bags", qty: 4, groupId: randomUUID(), name: "Meera Kulkarni", email: "meera.k@example.com", phone: "9800000001", eventSlug: "school-kit-drive", mode: "pickup", pickupAddress: "Flat 4, Sai Krupa, Achole Road, Nallasopara East", assignedTo: ids.volunteer });
  await db.insert(celebrationRequests).values({ userId: u.id, occasion: "bday", forWhom: "Aarav's 5th birthday", date: "2027-01-24", cause: "school", area: "Virar", startAmount: 5000, message: "We would like to give school kits instead of a party." });
  await db.delete(contactMessages).where(eq(contactMessages.phone, "9800000002"));
  await db.insert(contactMessages).values({ topic: "volunteer", name: "Imran Shaikh", phone: "9800000002", area: "Vasai", interests: ["days", "photo"] });

  // Made-up visits for the last 60 days
  await db.delete(analyticsEvents);
  await db.delete(dailyStats);
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const one = <T,>(list: readonly T[]) => list[Math.floor(rnd() ** 1.6 * list.length)];
  const visits: (typeof analyticsEvents.$inferInsert)[] = [];
  for (let d = 0; d < 60; d++) for (let v = 0; v < 6 + (60 - d) / 6 + rnd() * 8; v++) {
    const who = { ts: new Date(Date.now() - d * 864e5 - rnd() * 36e5), anonId: randomUUID(), sessionId: randomUUID().slice(0, 8), locale: one(["en", "hi", "mr"]), device: one(["mobile", "desktop", "tablet"]), source: one(["whatsapp", "direct", "instagram", "google", "facebook"]), country: "IN", props: {} };
    const add = (name: string, path: string) => visits.push({ ...who, name, path, eventSlug: path.startsWith("/events/") ? path.slice(8) : null });
    add("page_view", "/");
    if (rnd() < 0.6) add("page_view", one(["/events/school-kit-drive", "/events", "/events/diwali-ration-drive", "/about", "/blog"]));
    if (rnd() < 0.25) { add("page_view", "/donate"); if (rnd() < 0.5) { add("donate_start", "/donate"); if (rnd() < 0.7) add("donate_success", "/donate"); } }
    if (rnd() < 0.08) add("pledge_submit", "/events/school-kit-drive");
    if (rnd() < 0.08) add("volunteer_join", "/events/school-kit-drive");
    if (rnd() < 0.12) add("share_click", "/events/school-kit-drive");
  }
  for (let i = 0; i < visits.length; i += 500) await db.insert(analyticsEvents).values(visits.slice(i, i + 500));
  await db.execute(sql`insert into daily_stats (day, name, path, locale, device, source, count)
    select to_char(ts at time zone 'Asia/Kolkata', 'YYYY-MM-DD'), name, path, locale, device, source, count(*)::int from analytics_events group by 1, 2, 3, 4, 5, 6`);

  console.log(`\nDemo data and accounts ready.\n  Donor:    ${EMAIL} / ${PASSWORD}${TEAM.map(([, email, role]) => `\n  ${`${role}:`.padEnd(10)}${email} / ${TEAM_PASSWORD}`).join("")}\n\nStart the site and open /admin. The visits in Analytics are made up.\n`);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
