@AGENTS.md

# Asian Therapist Registry — Claude context

## What this project is
A standalone directory/registry platform for Asian psychologists and psychiatrists globally.
**Completely separate from PsycSuit / RitajaPractice.** Do not mix code, DB, or config.

## Tech stack
- Next.js 15 (App Router, TypeScript)
- Tailwind CSS
- Supabase (Postgres + Auth + Storage) — single shared DB, not multi-tenant
- Vercel (deployment)
- Domain: asiantherapist.app → Vercel (ritajasystems@gmail.com account)

## Key decisions
- Pricing: NPR-anchored (Free / NPR 999/mo / NPR 2499/mo), fees shown in local currency per clinician
- Auth: Supabase Auth, two account types — patient and clinician
- Clinician verification: manual admin approval after credential upload
- Reviews: verified patients only; flagged reviews go to admin moderation queue
- AI discoverability: JSON-LD schema on every profile, public search API, SEO-structured URLs
- RitajaPractice integration: reserved for future — do not build now

## Color tokens
- Teal 700: #1B4F5C (primary brand)
- Saffron: #E8A04A (accent / CTA)
- Ground light: #F8F5F0
- Ground dark: #0D1B22

## DB note
No Prisma — using Supabase JS client directly (@supabase/supabase-js). Single public schema.

## Strict isolation rules
- Do NOT reference or import anything from C:\Dev\practice-management-app
- Do NOT use multi-tenant DB patterns
- Do NOT commit .env or .env.local

## Deployment rules — READ BEFORE EVERY DEPLOY

### How deploys work
- Git repo: https://github.com/ritajasystems-ai/asian-therapist-registry
- Vercel account: ritajasystems@gmail.com (NOT bhattafoundation-2340)
- Deploy method: `git push origin main` — Vercel auto-deploys via GitHub integration. Never use `vercel deploy` or `npx vercel` directly; the CLI is logged into the wrong account locally.
- Production domain: https://asiantherapist.app (www.asiantherapist.app)

### Pre-deploy checklist (run every time, in order)
1. `npx tsc --noEmit` — must pass with zero errors
2. `npx next build` — must complete successfully; watch for prerender errors
3. Check that `.env.local` is NOT staged: `git status` must not show `.env.local` or `.env`
4. Confirm no imports from `C:\Dev\practice-management-app` crept in

### After pushing
- Verify deploy is live: `curl -sL -o /dev/null -w "%{http_code}" https://www.asiantherapist.app/therapists`
- Expected: 200. A 308 means redirect to www — follow it, still fine. Anything else = check Vercel dashboard.

### Env vars on Vercel (ritajasystems account)
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public anon key
- `SUPABASE_SERVICE_ROLE_KEY` — server-only service role key
- `GMAIL_USER` — Gmail address used for SMTP send (transactional emails now go via nodemailer/Gmail SMTP, not Resend)
- `GMAIL_APP_PASSWORD` — Gmail app password for SMTP auth
- `CRON_SECRET` — for cron route auth

### Common failure modes
- **Prerender error on /search** — means env vars missing in Vercel; check they're set
- **Email send fails silently** — check `GMAIL_USER`/`GMAIL_APP_PASSWORD` are set in Vercel; see `src/lib/email.ts` (nodemailer transport, sends from `hello@asiantherapist.app`)
- **Wrong Vercel account** — if `npx vercel whoami` shows `bhattafoundation-2340`, do NOT deploy via CLI; just push to git instead
