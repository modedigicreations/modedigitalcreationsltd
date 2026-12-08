# MODE Digital Creations — website

The public website for MODE Digital Creations Limited: products, services, company pages, contact form, newsletter and a staff-run blog.

- **Next.js 16** (App Router, Turbopack), **React 19**, **Tailwind CSS 4**
- **PostgreSQL** with **Drizzle ORM**
- **better-auth** for staff sign-in (no public sign-up)
- **TipTap** editor for blog posts; images are re-encoded to WebP and stored in Postgres

## Run locally

```bash
bun install
cp .env.example .env          # then fill in BETTER_AUTH_SECRET
bun run db:migrate
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' ADMIN_NAME='Your Name' bun run seed:admin
bun run dev
```

Open http://localhost:3000. Staff sign in at `/admin/login`.

## Content

Most page content (products, services, FAQs, testimonials, company details) lives in `lib/content.ts`.

**The team page is edited in the admin area** (`/admin/team`): add people, change names, roles, bios and photos,
reorder them, or hide someone without deleting their profile. No code change or redeploy is needed.

Images are in `public/images` (`products/`, `site/`, `team/`, `logos/`).

Blog posts are managed in the admin area (`/admin`): write in the editor, paste or import a Word (.docx) file,
add a featured image, set search title and description, then publish now or schedule a date.

To copy the posts from the old WordPress site (safe to run more than once):

```bash
bun run import:wordpress
```

Old WordPress post URLs (`/YYYY/MM/DD/slug`, `/category/...`, `/faqs`, `/privacy-policy`) redirect to their new pages.

## Admin roles

- **Editor**: write, publish and delete posts; edit the team page; read contact messages.
- **Admin**: everything editors can do, plus staff accounts, removing team members, deleting messages and managing subscribers (CSV export).

## Tests

```bash
bun run test        # unit tests
bun run build && bun run test:e2e   # browser tests at phone (390px) and desktop widths
```

The browser tests need a local Postgres database named `mode_site_test` (override with `E2E_DATABASE_URL`).
**It is wiped on every run.**

## Deploy on Railway

1. Create a project with a **PostgreSQL** service and a service from this repository. Railway builds with the `Dockerfile`.
2. Set these variables on the web service:

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
   | `BETTER_AUTH_SECRET` | output of `openssl rand -base64 32` |
   | `BETTER_AUTH_URL` | `https://modedigitalcreations.ng` |
   | `SITE_URL` | `https://modedigitalcreations.ng` |
   | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | the mailbox that sends contact-form emails (port 465 uses SSL; set `SMTP_SECURE=false` for 587) |
   | `RESEND_API_KEY` | alternative to SMTP: send through Resend instead |
   | `EMAIL_FROM` | the sender, e.g. `MODE Digital Creations <no-reply@modedigitalcreations.ng>`; with SMTP it must be an address that mailbox may send as |
   | `CONTACT_NOTIFY_TO` | inbox for contact-form messages (defaults to `info@modedigitalcreations.ng`) |
   | `ADMIN_EMAIL` | the first admin login, e.g. `admin@modedigitalcreations.ng` |
   | `ADMIN_PASSWORD` | its temporary password (10+ characters) |

3. Deploy. On every start the container applies database migrations, then creates the `ADMIN_EMAIL` account
   if it doesn't exist yet. It never overwrites an existing password (set `ADMIN_RESET_PASSWORD=true` for one
   deploy if the admin is locked out). After the first sign-in, change the password under **My account** and
   delete `ADMIN_PASSWORD` from Railway.
4. Alternatively, create admins from your machine using the database's public URL:

   ```bash
   DATABASE_URL='<public postgres url>' ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a-long-password' bun run seed:admin
   ```

5. Optionally import the old blog posts the same way with `bun run import:wordpress`.
6. Add the custom domains (`modedigitalcreations.ng` and `www.modedigitalcreations.ng`) in Railway and point DNS at them.
   Both the bare and `www` domains are accepted for staff sign-in.
