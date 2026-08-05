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
- Domain: asiantherapist.com via Porkbun → Vercel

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
