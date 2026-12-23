# NGO website

Donation site in English, Hindi and Marathi. Next.js 16, React 19, Tailwind 4, Postgres (Drizzle), Better Auth, Razorpay.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

No accounts or keys are needed. Until you add them:

| Missing | What happens instead |
|---|---|
| `DATABASE_URL` | Postgres runs inside the app and stores data in `.data/pg` |
| Razorpay keys | A "Test payment" pop-up. No money moves and receipts say TEST |
| `RESEND_API_KEY` | Emails, **including login codes**, are printed in the terminal |

A new database starts with real, neutral content and no numbers: two stories, the FAQ, and two draft drives. Two commands change what is in it. Stop the site first:

```bash
npm run db:clean   # start fresh: no donations, no visits, only admin@example.com. Old data moves to .data/old-…
npm run db:seed    # add demo drives, donations and made-up visits, to see full pages
```

Both refuse to run on a real database. After `db:seed`:

| Demo account | Password | Can open |
|---|---|---|
| admin@example.com | demo-team-1 | everything in `/admin` |
| editor@example.com | demo-team-1 | `/admin` without money pages; emails, phones and addresses are hidden |
| field@example.com | demo-team-1 | `/en/field`, a phone page for drive days |
| rahul.s@example.com | demo-donor-1 | My donations |

To add real services, copy `.env.example` to `.env.local`. Delete `.data` to start with an empty database.
The local database allows one process at a time, so don't run two servers on it.

### Fast or editable

| Command | Use it for |
|---|---|
| `npm run dev` | Writing code. Pages are prepared in the first minute after starting; clicks are slower until the terminal says "All pages are ready". |
| `npm run preview` | Trying or showing the site. Builds first, then every click is instant. Code changes need a new run; edits in `/admin` show at once. |

Run one of them at a time: both use the local database.

## Admin

Everything the site says is stored in the database and edited at `/admin`: events, needed items, expenses, bills, blog, FAQ, polls, NGO details, team, documents, privacy text. The files in `src/content` and `src/config/site.ts` are only the starting content for a new database (`src/content/demo` is for `db:seed`). Empty NGO details are not shown on the site. The dashboard lists what is still missing before going live.

- **Field team:** `/en/field` for attendance, received items, pickups, and photos or bills. Those wait in Approvals before they show.
- **History:** every change is recorded. Admins can undo changes to events, stories, FAQ and NGO details.
- **When a drive is over:** set its status to Completed and add photos, expenses, bills and the date you shared them.
- **Cancelling a drive** hides it. Its donations then show to donors as general fund.

### Giving someone access

Roles can't be changed on the website. The person signs up first, then send this from Postman:

```
POST https://<site>/api/admin/roles
Authorization: Bearer <ROLE_API_SECRET>
{ "email": "person@example.com", "role": "editor" }
```

Roles: `donor`, `volunteer`, `editor`, `admin`. The person is logged out and logs in again. `GET` on the same address lists the team.

## Analytics

`/admin/analytics`. Our own tool, nothing goes to other companies. Totals count every visit without identity. Only people who tap Allow are remembered between pages, for 90 days. No IP addresses are stored, and the team's own page views are not counted.

Visits older than 90 days are deleted every night by the server itself. By hand: `POST /api/cron/rollup` with `Authorization: Bearer <CRON_SECRET>`.

## Google (SEO)

- `/admin/settings` → Google: the areas you work in (used in page titles), social pages, Search Console code.
- Each event and story has its own Google title and description. Empty means the normal title and summary.
- Hindi and Marathi pages count in Google only once their title and story are translated. Until then Google is sent to the English page.
- `src/lib/meta.ts` makes titles and share previews, `src/lib/structured-data.ts` the facts for Google. Values in [brackets] are never sent.
- `NEXT_PUBLIC_SITE_URL` must be the real domain **before** `npm run build`. After launch, add the site to Search Console and submit `/sitemap.xml`.

## Where to change the rest

| What | File |
|---|---|
| Buttons, labels, emails in 3 languages | `src/messages/*.json` |
| Colours and fonts | `src/app/globals.css` |
| Minimum and maximum donation, "what ₹500 buys" | `src/config/site.ts` |

## How it is built

- **Public pages are static** and identical for everyone, so Cloudflare can cache them. Saving in `/admin` refreshes the pages it affects. Live totals, lists and the login state are fetched by the browser from `/api`.
- **Account, tracking, thank-you, field and admin pages** are private and never cached.
- `src/lib/content.ts` is the only place pages read content from. `src/lib/admin` holds every admin change; each function checks the person's role first.
- `src/lib/donations.ts → markPaid` is the only code that marks a donation paid. It runs from the Razorpay webhook, or right after Checkout once the signature is valid **and** Razorpay's API confirms the payment.
- `src/components/ui` holds the reusable parts (Button, Drawer, Field, RadioCards, Chips, Tabs…), `src/components/admin` the admin ones.

## Going live (Fly.io, Neon, Cloudflare)

1. **Neon:** create a database and copy its connection string. Tables and starting content are created at the first deploy.
2. **R2:** create a bucket with a public address and an API token.
3. **Resend:** verify your domain. **Razorpay:** get the keys.
4. In `fly.toml`: change `app` and the lines marked HERE.
5. `fly apps create <name>`. Put the values from `.env.example` (all except `ALLOW_LOCAL_SERVICES`, `NEXT_PUBLIC_SITE_URL`, `R2_PUBLIC_URL`) in a file named `.env.fly`, then `Get-Content .env.fly | fly secrets import`. Don't name it `.env.production`: your computer would then use the real database.
6. `fly deploy --ha=false`. Later deploys are the same command.
7. **Cloudflare:** point the domain at the app (proxied), SSL mode "Full (strict)", and add a Cache Rule: hostname equals your site and path does not start with `/admin` → *Eligible for cache*, Edge TTL *Use cache-control header if present, bypass cache if not*, Browser TTL *Respect origin*.
8. Razorpay webhook: `https://<site>/api/webhooks/razorpay`, events `payment.captured`, `payment.failed`, `refund.processed`.
9. Sign up on the site, make yourself admin (see above), and finish the list on the dashboard.

Have a CA check the receipt, 80G and refund wording, and a native speaker the Hindi and Marathi. Run one server only: rate limits are kept in its memory.

## Clearing the cache

Saving in `/admin` clears what changed. If something still looks old: `/admin` → **Clear all caches**, or

```
POST https://<site>/api/purge
Authorization: Bearer <PURGE_SECRET>
{ "paths": ["*"] }          or { "paths": ["/events/school-kit-drive"] }, without the language
```

Our own pages are fresh at once. Cloudflare follows within about a minute, because calls are collected for 30 seconds.

Not built yet: showing different content to different visitors.

`npm run check` tests translations, types and lint.
