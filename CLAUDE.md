@AGENTS.md

# Project notes

See README.md for how to run it and where things live. Rules that are easy to break:

- Public pages must stay static: no cookies, headers or database reads while rendering them. Fetch live data from `/api` in a small client component (see `src/components/event/live.tsx`).
- Read content only through `src/lib/content.ts`. It is in the database; `src/content` is the starting content for a new one. Never put made-up numbers, people or claims there: demo data goes in `src/content/demo`.
- Every `/admin` page starts with `await requirePage(role)` and every admin action with `await requireRole(role)`. Editors never get full emails, phones, PAN or addresses.
- After changing content, call `publish()` and `audit()`.
- Buttons are `type="button"` unless you pass `type="submit"`.
- Every visible text goes in all three files in `src/messages`. Run `npm run check`.
- Inside a `db.transaction`, use only `tx`. Calling `getDb()`, `getSite()` or `getEvent()` there hangs the local database: read those first.
- Pages with an unknown part in the address (`[slug]`, `[id]`) need `export const instant = false`, or they fail in the built site only. Test with `npm run preview`, not just `npm run dev`.
- Public pages must not set cookies: Cloudflare would stop caching them.
- Never trust the browser for amounts, payment status or who is signed in.
- Public lists return names only, never emails, phone numbers or amounts.
- Pop-ups use `Drawer` + `useDrawer`, loaded with `next/dynamic`.
- Admin is English only and lives outside `[locale]`. `/field` is in three languages.
- Analytics: no IP, email, phone or exact amounts. Nothing that identifies a visitor without consent.
- No monthly giving. Roles change only through `/api/admin/roles`. Not built yet: personalization.
