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

Demo accounts and data (stop `npm run dev` first, run this, start again):

```bash
npm run db:seed
```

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

Everything the site says is stored in the database and edited at `/admin`: events, needed items, expenses, bills, blog, FAQ, polls, NGO details, team, documents, privacy text. The files in `src/content` and `src/config/site.ts` are only the sample content for a new database.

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

Run this once every night (a cron job on the server, or a GitHub Action). It deletes visits older than 90 days:

```bash
curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/rollup
```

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

## Before going live

1. Set every variable in `.env.example` except `ALLOW_LOCAL_SERVICES`. Then `npm run db:migrate` and, for the sample content, `npm run db:import`.
   With `ANALYTICS_DATABASE_URL`, run `db:migrate` once with `DATABASE_URL` set to that address too.
2. Razorpay webhook: `https://<site>/api/webhooks/razorpay`, events `payment.captured`, `payment.failed`, `refund.processed`.
3. Have a CA check the receipt wording, 80G text and privacy policy.
4. Have a native speaker check the Hindi and Marathi.
5. Run `npm run build` with `DATABASE_URL` and `R2_PUBLIC_URL` set. Without them the pages are built from the sample content.
6. Cloudflare must respect the site's own cache headers, otherwise edits and scheduled stories appear late.
7. Run one server. Rate limits are kept in its memory.

Not built yet: showing different content to different visitors.

`npm run check` tests translations, types and lint.
