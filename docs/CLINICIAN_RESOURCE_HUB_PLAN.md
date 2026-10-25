# Clinician Resource Hub — Product Plan (GoodTherapy-informed)

**Project:** AsianTherapist (`asian-therapist-registry`)  
**Date:** 2026-10-16  
**Status:** Phase 1 built locally (hub + 10 web worksheets); PDF assets optional next  
**North star:** Free, clinician-to-clinician library — worksheets, guides, and practice tools — with **Asian / diaspora cultural context** that generic directories do not offer.

---

## 1. What GoodTherapy does (study notes)

GoodTherapy runs **two related but different** resource systems. AsianTherapist should learn from both, not merge them blindly.

### 1A. Patient-facing: “Worksheet Resources”

**URL pattern:** `/worksheets-resources.html` → category pages → individual assets.

**Browse model**

- Top-level **topics:** Anxiety, Depression, Guides, Parenting (tile/grid).
- **Search** + “Browse by topic” on the hub page.
- Each item is a **single-purpose printable** (mostly PDF).

**Representative worksheet types** (from their public catalog / download forms)

| Area | Examples |
|------|-----------|
| Anxiety | Coping Skills: Anxiety, Worry Exploration, Exposure Tracking Log, Decatastrophizing |
| Depression | Coping Skills: Depression, Supporting Someone with Depression, Challenging Negative Thoughts |
| CBT / thought work | Automatic Thought Record |
| Mindfulness | RAIN technique |
| General | Gratitude exercises, Self-help exercises |
| Guides (longer) | Ultimate Guide to Finding a Therapist; Ultimate Guide to Parenting |
| Psychoeducation | Men’s mental health conversation guide; grief/holidays; suicide conversation starters |

**Asset format**

- Primary: **PDF** (branded header “goodtherapy.org”, clean 1–2 page layouts).
- Some PDFs are **directly linked** from `/blog/wp-content/uploads/...` (crawlable, no login).
- Many downloads are **email-gated:** user submits name/email → Mailchimp/list → **email with PDF links** (lead gen + list building).

**Content style**

- Plain language for **clients** (patients use with therapist or alone).
- Short instructions at top, fill-in fields, examples in italics.
- Not clinician-only — this is **SEO + trust** for the consumer side of the directory.

**Business role**

- Drives organic search (“anxiety worksheet PDF”).
- Captures emails for nurture.
- Supports brand as “helpful,” not only “find a therapist.”

---

### 1B. Professional-facing: “Resources for Mental Health Professionals”

**URL:** `/for-professionals/`

**Positioning:** “Clinical work + running a practice” — marketing, business, tech, CE, wellbeing.

**Content pillars (current GoodTherapy page)**

1. **Profile Writing Toolkit** — optimize directory listing copy (specialties, approach, client focus).
2. **Safe and affirming therapy spaces** — inclusion, identity, welcoming practice.
3. **Therapist well-being** — burnout, compassion fatigue, boundaries.
4. **Continuing education / professional development** — CE credits, lifelong learning.
5. **Practice management** — subdivided into:
   - Marketing for therapists  
   - Business management  
   - Software / HIPAA-aware tech  
   - Professional development  

**Format**

- Mostly **articles, toolkits, webinars** (not always a file download).
- Tied to **getting listed** on GoodTherapy (CTA throughout).

**Business role**

- Retain listed clinicians.
- SEO for “marketing for therapists,” “private practice business,” etc.
- Cross-sell directory membership.

---

### 1C. GoodTherapy patterns worth copying (ethically)

| Pattern | Why it works |
|---------|----------------|
| **Topic taxonomy** | Anxiety / Depression / Guides / Parenting is simple; search + tiles scale. |
| **One asset = one outcome** | “Automatic thought record” not “CBT pack mega-PDF.” |
| **Preview + metadata** | Title, 2-sentence description, who it’s for, page count, language. |
| **Editable vs print-only** | They skew print PDF; clinicians often want **Word/Google Doc** — opportunity for us. |
| **Hub + deep links** | Category landing pages for SEO (`/resources/anxiety/...`). |
| **Email gate (optional)** | Trade download for email — we may skip or use **verified clinician account** instead. |

### 1D. What NOT to copy

- **Do not scrape or republish GoodTherapy PDFs** — copyright + brand. Create **original** or properly licensed (CC-BY, vendor licenses) content.
- **Do not email-gate everything** if it conflicts with “free forever, no tricks” brand — gating can feel like the paid directories you’re against.
- GoodTherapy’s **US-centric** examples — our moat is **Asia + diaspora** (language, family, shame, immigration, joint family, etc.).

---

## 2. AsianTherapist opportunity

You already have:

- **Directory** (patients ↔ verified clinicians).
- **For clinicians** + **free forever** positioning.
- **Practice Room** (live mentorship for early-career clinicians).
- **Blog** (SEO, psychoeducation).
- **Admin verification** (credential check).

A **Clinician Resource Hub** strengthens:

1. **Reason to list** — “I get the directory *and* a growing tool library.”
2. **Reason to return** — bookmarks, new sheets monthly.
3. **SEO** — “Nepali therapist intake form,” “CBT worksheet Hindi,” etc.
4. **Alignment with Practice Room** — recordings + downloadable follow-ups.

**Working name options**

- `/clinician-hub` (professional, broad)
- `/resources` (SEO-friendly; clarify clinician vs patient in UI)
- `/toolkit` (matches GoodTherapy “Profile Writing Toolkit” language)

**Recommendation:** Public hub at **`/resources`** with subpaths:

- `/resources/for-clinicians` — practice + clinical tools (primary)
- `/resources/for-clients` — optional later (patient worksheets, like GoodTherapy consumer side)

---

## 3. Product vision (v1 → v3)

### Vision statement

> A **free, culturally informed library** where Asian and diaspora clinicians download intake forms, session handouts, CBT/DBT worksheets, and private-practice checklists — in **PDF and editable Word** — without paywalls or monthly fees.

### Principles

1. **Clinician-first** — default audience is listed / verified professionals; patient-facing sheets are clearly labeled.
2. **Free forever** — no “premium worksheet pack”; aligns with About pledge.
3. **Cultural layer** — every generic tool gets an “Asian context” variant where it matters (family systems, stigma, diaspora guilt, etc.).
4. **Original or licensed** — document author + license on each asset.
5. **Low ops cost** — static files in storage + metadata in DB or markdown; no heavy LMS.

---

## 4. Content taxonomy (proposed)

### Tier A — Clinical handouts (client-facing, clinician distributes)

Mirror GoodTherapy **topics**, add **culture** dimension:

| Category | Subtopics | Formats |
|----------|-----------|---------|
| **Anxiety & worry** | Worry log, exposure hierarchy, grounding | PDF + DOCX |
| **Depression & mood** | Behavioral activation, activity scheduling, support psychoed | PDF + DOCX |
| **CBT / thoughts** | Thought record, cognitive distortions (localized examples) | PDF + DOCX |
| **DBT skills** | TIPP, PLEASE, distress tolerance one-pagers | PDF |
| **Mindfulness** | RAIN, body scan, 5-4-3-2-1 (short) | PDF |
| **Relationships & family** | Boundaries **with collectivist framing**, filial piety discussion prompts | PDF + DOCX |
| **Trauma & safety** | Grounding, safety plan (not a substitute for emergency care — disclaimer) | PDF |
| **Children & teens** | Parent psychoed (school pressure, exam stress — South Asia relevant) | PDF |
| **Diaspora & identity** | Immigration grief, code-switching, “two homes” | PDF + DOCX |

**Languages (phased):** English first → Nepali / Hindi / Bangla **cover sheets** or bilingual side-by-side where you have reviewer capacity.

### Tier B — Practice operations (clinician-only)

GoodTherapy “practice management” adapted to **your audience** (many solo, low-tech, multi-country):

| Category | Examples |
|----------|----------|
| **Intake & consent** | Intake questionnaire template, telehealth consent, fees/cancellation policy template |
| **Session admin** | SOAP/DAP note skeleton (non-EHR), termination checklist, referral letter template |
| **Private practice 101** | Fee setting worksheet, first 10 clients checklist, no-show policy |
| **Marketing (ethical)** | Directory profile worksheet (compete with GT “Profile Writing Toolkit”), ethical social post prompts |
| **Supervision & burnout** | Self-supervision log, compassion fatigue checklist |
| **Compliance awareness** | “Know your local rules” one-pagers by country (Nepal, India, UK diaspora) — **informational, not legal advice** |

### Tier C — Directory + community (meta)

| Asset | Purpose |
|-------|---------|
| How to write your AsianTherapist profile | Listing quality |
| Credential upload checklist | Faster verification |
| Practice Room prep worksheet | Tie-in to live series |

---

## 5. Access & trust model (choose one for v1)

| Model | Pros | Cons |
|-------|------|------|
| **A. Fully public** | Max SEO, simplest, matches “free” | Scraping, no clinician login funnel |
| **B. Free account required** | Email capture, dashboard link | Friction; some won’t sign up |
| **C. Verified clinician only** | Trust, professional-only ops templates | Excludes pre-listing visitors; more eng work |

**Recommendation**

- **Tier A (client handouts):** **Public download** — helps patients via clinicians, SEO like GoodTherapy.
- **Tier B (practice ops):** **`/login` clinician** — any signed-up clinician; optional upgrade to **verified badge required** for sensitive templates (referral letters).
- **No email gate** for v1 (differentiate from GoodTherapy + list fatigue). Optional: “Send me new resources” **opt-in** in footer only.

---

## 6. UX / IA (site map)

```
/resources                          → Hub: search, featured, categories
/resources/clinical                 → Tier A index
/resources/clinical/[category]      → e.g. anxiety, depression
/resources/clinical/[category]/[slug] → Asset detail + download buttons
/resources/practice                 → Tier B index (login prompt if needed)
/resources/practice/[slug]
/resources/guides/[slug]            → Longer PDF guides (multi-page)
```

**Asset detail page (each item)**

- Title, category tags, language, page count, last updated
- **Who it’s for:** Client / Clinician / Both
- **When to use:** 2–3 sentences
- **Download:** PDF | DOCX (if available)
- **License:** “© AsianTherapist — free to use with clients in your practice; no resale”
- **Related:** 3 links (internal)
- **Disclaimer** (clinical + not emergency care)
- CTA: List your practice free / Practice Room

**Navigation**

- Header **For clinicians** dropdown: List your practice | Resource hub | Practice Room
- Footer: Resource library link
- Clinician dashboard tile: “Download resources”

---

## 7. Technical architecture (fits current stack)

**Today:** Next.js 15 App Router, Supabase, Vercel, no Prisma.

| Piece | Approach |
|-------|----------|
| **Metadata** | Start: `src/lib/resources/manifest.ts` or JSON per asset; later: Supabase table `resources` |
| **Files** | Supabase Storage bucket `clinician-resources` (private or public per tier) |
| **Delivery** | Public files: `https://www.asiantherapist.app/api/resources/download?slug=` with logging; or direct CDN URL |
| **Auth** | Supabase session — reuse clinician auth; gate Tier B in route handler |
| **Admin** | Phase 2: `/admin/resources` upload slug, title, category, file paths |
| **Analytics** | Simple: `download_count` column + optional Plausible event |
| **Sitemap** | Add `/resources/**` to `sitemap.ts` for public pages |

**File types v1:** PDF + DOCX. **Phase 2:** PPTX (psychoed slides), XLSX (fee calculator).

---

## 8. Content sourcing (legal + sustainable)

| Source | Use |
|--------|-----|
| **Original** (you / collaborators) | Primary — CBT sheets you already use in practice |
| **CC-licensed** | Open textbook supplements; keep attribution file |
| **Commission** | Pay Nepali/Indian clinicians small fee to localize examples |
| **AI-assisted draft** | Human clinician **must review** before publish — document reviewer name |
| **GoodTherapy** | **Inspiration only** — structure/topics, not text/layout copy |

**Each asset record**

- `slug`, `title`, `category`, `audience`, `authors[]`, `reviewed_at`, `license`, `languages[]`, `files: { pdf, docx }`

---

## 9. Phased roadmap

### Phase 0 — Plan & pilot content (1–2 weeks)

- [ ] Finalize name + IA (`/resources` vs `/clinician-hub`)
- [ ] Pick **10 pilot assets** (5 clinical, 5 practice) — original PDFs
- [ ] Write site-wide **disclaimer** + **usage license** (one paragraph)
- [ ] Design one **template layout** (teal/saffron brand) for PDF generation

### Phase 1 — MVP hub (2–3 weeks dev)

- [ ] Static manifest + hub UI (grid, category filter, search client-side)
- [ ] Asset detail pages (SSG from manifest)
- [ ] Public PDFs in `/public/resources/` or Supabase public bucket
- [ ] Sitemap + JSON-LD `DigitalDocument` for SEO
- [ ] Link from For clinicians, About, footer

### Phase 2 — Auth + clinician tier (1–2 weeks)

- [ ] Gate practice templates behind clinician login
- [ ] Dashboard “Resources” card
- [ ] Download logging (optional)

### Phase 3 — Admin + growth (ongoing)

- [ ] Admin upload UI
- [ ] Monthly drop (newsletter / Practice Room tie-in)
- [ ] Patient-facing subsection if SEO demand clear
- [ ] Translated variants

### Phase 4 — Community (optional)

- Submit a resource (moderated)
- “Used by X clinicians” social proof (privacy-safe counts only)

---

## 10. SEO & discovery

**Target queries (examples)**

- “therapy intake form template PDF”
- “CBT thought record worksheet PDF”
- “psychologist private practice checklist Nepal / India”
- “culturally sensitive therapy handout Asian families”

**Tactics**

- One URL per asset; descriptive slug (`automatic-thought-record`, not `worksheet-7`)
- Link from relevant **blog posts** and **country pages** (“Resources for clinicians in Nepal”)
- `llms.txt` section for public resource API or index page (AI discoverability — consistent with your existing strategy)

---

## 11. Risks & mitigations

| Risk | Mitigation |
|------|------------|
| **Clinical liability** | Prominent disclaimer; not emergency service; “for professional use” |
| **Copyright** | No GoodTherapy republish; license field per file |
| **Scope creep** | v1 = download library only, not course/LMS |
| **Hosting cost** | PDFs compressed; storage negligible on Supabase |
| **Low-quality uploads** | Admin review + named clinical reviewer |
| **Patient misuse** | Label client handouts; link crisis resources (`/start`, blog crisis posts) |

---

## 12. Success metrics (6 months)

| Metric | Target (indicative) |
|--------|---------------------|
| Unique assets live | 30+ |
| Monthly resource page views | Track in analytics |
| Downloads per asset | Top 10 inform Phase 3 topics |
| Clinician signups citing “resources” | Optional signup survey field |
| Time on site / return visits | Up among logged-in clinicians |

---

## 13. Pilot pack — suggested first 10 titles

**Clinical (public PDF + DOCX where useful)**

1. Automatic thought record (with **family/shame** worked examples)
2. Worry exploration (GoodTherapy-style questions, original copy)
3. Behavioral activation week planner
4. Grounding: 5-4-3-2-1 + breath (one page)
5. “Talking to family about therapy” psychoed for clients

**Practice (clinician login)**

6. Directory profile worksheet (specialty + cultural focus)
7. Intake form template (solo practice)
8. Fees, cancellation & telehealth policy template
9. New private practice — first 90 days checklist
10. Session note skeleton (SOAP/DAP) — not a medical record system

---

## 14. Open decisions (need your call)

1. **Public vs verified-only** for practice templates (Section 5)?
2. **Patient-facing hub** at launch or Phase 3?
3. **Branding:** “Resource Hub” vs “Clinician Toolkit” vs “Library”?
4. **Who creates first 10** — you solo, or invite Practice Room guests to co-author?
5. **Nepali/Hindi** in v1 or v2?

---

## 15. Next step

When you approve direction, implementation order:

1. Add `docs/` content manifest + 2 sample PDFs locally  
2. Build `/resources` hub (Phase 1)  
3. Wire nav + for-clinicians CTA  
4. Deploy via existing Vercel CLI path  

**Related files:** `for-clinicians/page.tsx`, `practice-room/page.tsx`, `about/page.tsx` (free forever narrative).
