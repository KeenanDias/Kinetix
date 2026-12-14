# Kinetix Volleyball Drop-ins

A mobile-first site for booking volleyball drop-ins at **https://www.kinetixsports.ca**. Players pay by Interac e-Transfer and upload a screenshot. The host approves each spot in one tap.
There is no payment gateway. Everything runs on free tiers.

**Stack:** Next.js 16 (App Router, React 19, TypeScript) · Tailwind CSS v4 · Supabase (Postgres, Storage, Auth, Realtime) · Resend (email) · Cloudflare Workers via `@opennextjs/cloudflare` · GitHub Actions (daily cleanup)

## Services and what each one does

| Service | Used for | Free-tier limits to know |
| --- | --- | --- |
| **Cloudflare** | Hosts the site (Worker `kinetix`) and DNS for `kinetixsports.ca` | Workers free: 100k requests/day and a short CPU limit per request. Errors appear under Worker → Observability. |
| **Supabase** | Database, private `receipts` bucket for screenshots, admin login | Free projects pause after 7 days with no activity. The daily cleanup job keeps it active. There are no downloadable backups on the free plan. |
| **Resend** | Sends all email from `info@kinetixsports.ca` (domain verified) | 3,000/month and 100/day |
| **GitHub** | Code, plus the daily data-cleanup job (`.github/workflows/cleanup.yml`) | GitHub turns off scheduled jobs after 60 days with no commits. Re-enable it under Actions if that happens. |

## How approval works

When a player registers, the host gets an email with a **"Review & Approve →"** button.

1. The host checks their bank for the e-Transfer and taps the button. **No login is needed.** The link is signed and expires after 14 days.
2. A phone-friendly page opens with the player's details, the screenshot and the current capacity (e.g. 14/18).
3. The host taps **Approve**, **Waitlist** or **Reject** (with an optional reason).
4. On approval, the player is emailed: the **amount paid**, the **date and time**, the **venue and address** (with a Google Maps link), the **court number** and the **arrival info** (door code, entrance).

`/admin` is the full dashboard behind an email and password login. Use it to create, edit, hide or cancel sessions, see every registration in tabs and manage capacity. New registrations appear live.

> Why approval happens on a page and not in the email itself: email security scanners open every link in an email automatically. A plain "approve" link would approve players before the host saw them. The link opens a page, and only the button on that page approves.

Players reply to emails at `NEXT_PUBLIC_CONTACT_EMAIL` (the sending domain has no mailbox). Host notifications reply straight to the player.

## Setting it up from scratch

1. **Supabase:** create a project. In the SQL Editor, run every file in `supabase/migrations/` **in order** (`0001` to `0006`). Each one is safe to re-run.
2. **Admin user:** go to Authentication → Users → *Add user* (email and password). Then run:
   ```sql
   insert into public.admins (user_id, email)
   select id, email from auth.users where email = 'host@example.com';
   ```
   Then go to Authentication → Sign In / Providers and **turn off "Allow new users to sign up"**.
3. **Resend:** verify the sending domain and create an API key.
4. **Env:** copy `.env.example` to `.env.local` and fill it in. Generate `REVIEW_LINK_SECRET` and `CRON_SECRET` with `openssl rand -base64 48`.
5. Run locally:
   ```bash
   npm install
   npm run dev
   ```
   Without a real `RESEND_API_KEY`, emails (including the one-tap review link) are printed in the terminal instead of being sent.

## Settings (environment variables)

All of them are listed in `.env.example`. On Cloudflare they go in two places:

- **`NEXT_PUBLIC_*`** values are baked into the site **at build time**. Add them as *build* variables, then redeploy after any change.
- **Secrets** (`SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `REVIEW_LINK_SECRET`, `CRON_SECRET`, `EMAIL_FROM`, `HOST_NOTIFY_EMAILS`) go in Worker → Settings → Variables and Secrets. `wrangler.jsonc` has `keep_vars: true`, so deploys don't wipe them.

Check what the live site can see at **`/api/health`**. It shows each setting as set or missing, never the values.

`HOST_NOTIFY_EMAILS` is a comma-separated list of everyone who should get the "new registration" email.

## Deploying

```bash
npm run preview   # build and run the Cloudflare version locally
npm run deploy    # build and deploy to Cloudflare
```

`npm run deploy` builds from your local `.env.local`, so make sure `NEXT_PUBLIC_SITE_URL` there is `https://www.kinetixsports.ca`. Email links use it.

New database changes go in a new numbered file in `supabase/migrations/`. Run it in the Supabase SQL Editor **before** deploying code that needs it.

## Daily data cleanup

`.github/workflows/cleanup.yml` calls `POST /api/cron/cleanup` every day. It deletes payment screenshots 30 days after a session, unused uploads after 1 day, and sessions and registrations 12 months after they end (the promise on `/privacy`).
It needs the repo **secret** `CRON_SECRET` (same value as the site's) and the repo **variable** `SITE_URL` (`https://www.kinetixsports.ca`). If either is missing, the job prints "skipping" and still shows as successful, so check a run's log to confirm it actually ran.

## Structure

```
supabase/migrations/                SQL: tables, RLS, capacity-safe status function, receipts bucket, later additions
src/proxy.ts                        refreshes the Supabase session, gates /admin
src/app/
  page.tsx                          home: hero + schedule
  drop-ins/page.tsx                 schedule
  drop-ins/[id]/register/page.tsx   session summary, rules, registration form
  drop-ins/submitted/page.tsx       "Pending review" success screen
  drop-ins/actions.ts               startReceiptUpload (signed upload link), submitRegistration
  admin/login/page.tsx              Supabase Auth login
  admin/(portal)/page.tsx           dashboard + quick session creator
  admin/(portal)/sessions/[id]/     session editor + registrations table
  admin/actions.ts                  signIn, createSession, updateSession, deleteSession, updateRegistrationStatus
  review/[token]/                   one-tap review page from the host's email
  api/cron/cleanup/                 data retention job
  api/health/                       which settings the live site can see
  privacy/page.tsx                  privacy policy
src/lib/                            supabase clients, email templates, signed review tokens, formatting, config
```

## Security notes
- `registrations` and the `receipts` bucket are private. Only admins can read them, through RLS. Players upload their screenshot straight to storage with a one-time signed link, and the registration is saved by a server action using the service-role key.
- `court` and `arrival_info` are hidden from the public API (column-level grants). They are only sent in the approval email.
- Approvals go through `set_registration_status()`, which locks the session row. Two hosts cannot overfill the last spot, and a group is only approved if the whole group fits. Approving twice has no effect and does not send a second email.
- One active registration per email per session. Honeypot field against bots. Receipts: images only, 5 MB maximum.
- The repo is public. Never commit `.env.local` or `.dev.vars`.
