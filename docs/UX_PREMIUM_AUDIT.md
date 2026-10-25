# UX & contrast audit — AsianTherapist vs GoodTherapy (2026-10-16)

Live references:

- [GoodTherapy — Find a Therapist](https://www.goodtherapy.org/find-therapist.html)
- [AsianTherapist — Search](https://www.asiantherapist.app/search)
- [AsianTherapist — Resources](https://www.asiantherapist.app/resources)

---

## 1. Text color & contrast (theme)

### What felt “not premium”

| Issue | Cause | Fix (this pass) |
|-------|--------|------------------|
| Links and ghost buttons vanish in dark mode | `color: var(--teal-700)` on `--surface` (~2:1 contrast) | Semantic `--link` / `--link-hover` (light + dark) |
| Stats / “View” pills on search sidebar | `--teal-700` on `--teal-50` in dark | `--on-accent-soft` on tinted surfaces |
| Filter sidebar title | `--teal-500` on dark `--teal-50` | `--accent-fg` |
| Meta lines too faint | Overuse of `--text-muted` for location, fees, counts | Prefer `--text-secondary` for readable meta |
| Verified badge on profile | Hard-coded light-green only | `--badge-verified-*` tokens |
| Small uppercase labels (booking panel) | 10px + muted | `--text-secondary` |

### Design tokens (use these going forward)

| Token | Use |
|-------|-----|
| `--text-primary` | Headings, names |
| `--text-secondary` | Body, card meta, filter labels |
| `--text-muted` | Timestamps, legal footnotes only |
| `--link` | Text links, outline buttons on `--surface` |
| `--on-accent-soft` | Text on `--teal-50` / `--teal-200` chips |
| `--accent-fg` | Section titles on tinted bars |
| `--accent-emphasis` | “Usually responds in…” highlights |
| `--teal-700` | **Backgrounds only** (header, primary buttons) |

Run **`npm run a11y:contrast`** after token changes.

### Still to sweep (Phase 2)

- Auth/signup flows and `edit-profile` (some raw `--teal-700` remain).
- Footer / home marketing blocks — audit `--text-muted` on `--ground`.
- Map remaining `rgba(46,139,154,0.12)` chips to a single `--chip-*` token for dark borders.
- Optional: **force light theme** on patient-facing directory only (premium “clinical directory” look like GT) while keeping dark for resources — product decision.

---

## 2. Search & directory — vs GoodTherapy

### GoodTherapy strengths

- Hero **“Find The Right Therapist”** with location + issue picker + international entry.
- Massive **SEO lattice**: states, provinces, popular cities, issues, modalities.
- **Saved therapists**, provider type tabs (therapist / facility / supervisor).
- **Spotlight** providers on landing.
- Mature **results** UX (map, distance, insurance — US-centric).

### AsianTherapist — current (premium / advanced?)

| Area | Verdict | Notes |
|------|---------|--------|
| **Header search** | Strong | Dual field (query + location), sticky teal bar — feels modern vs GT’s separate landing. |
| **Quick filters** | Strong | Type / format / accepting in header — faster than GT for repeat users. |
| **Desktop layout** | Advanced | 3-column: refine | results | featured + stats + CTA — more “product” than GT list pages. |
| **Result cards** | Good, not GT-scale | Photo, verified badge, ethnicity/language/specialty chips, fee, rating, featured border — **no map, no distance, no insurance, no save/favorite**. |
| **Filters** | Good niche | **Ethnicity + language + country** — differentiated; GT is geo/issue first. |
| **Empty state** | Good | Clinician recruitment CTA when directory is thin. |
| **SEO geography** | Ahead (niche) | Country / city / neighbourhood / language routes + JSON-LD — GT-level depth for **Asia/diaspora**, not US zip grid. |
| **Scale signals** | Behind | GT shows directory depth; we show “2 therapists” in early markets — needs copy + featured spotlight even with low N. |

**Summary:** Search UX is **modern and culturally differentiated**, not yet **“mature directory premium”** like GoodTherapy (saved lists, issue taxonomy, map, social proof density).

### Recommended upgrades (priority)

1. ~~**Result card:** 2-line bio snippet, “Responds in X hours” when stats exist~~ — **Done (local)** `ResultsGrid` + `getInquiryStatsBatch`.
2. ~~**Save / shortlist**~~ — **Done (local)** heart + `?saved=1` filter (`SaveTherapistButton`, localStorage).
3. ~~**Issue/specialty picker**~~ — **Done (local)** header `Help with…` select + sidebar/mobile filters (`specialty` param).
4. ~~**Spotlight carousel**~~ — **Done (local)** `SearchSpotlight` on `/search`.
5. **Light-first directory theme** option for readability (GT is overwhelmingly light UI) — still open.
6. **Similar therapists** on profile — still open.
7. **Map / office media** — still open.

---

## 3. Clinician profile — vs GoodTherapy

### GoodTherapy profile (typical)

- Long-form narrative, credentials, modalities, fees, office photo/map, contact CTA, reviews, “Email me” / phone funnels, related therapists.

### AsianTherapist profile

| Feature | Status |
|---------|--------|
| Hero (photo, gradient band, name, credentials) | Premium layout |
| Verified badge | Yes (now theme-aware) |
| Ethnicity / language / specialty / approach chips | Strong differentiator |
| Structured sections (About, Practice details) | Yes |
| Sticky **booking panel** (fees, formats, inquiry) | Advanced — GT-like conversion focus |
| **Platform inquiry** (no public email/phone) | Better for trust/metrics; less “instant contact” than GT |
| Reviews (verified, masked names) | Yes |
| Response-time / reply-rate social proof | Yes (when data exists) |
| Social links (premium tier) | Yes |
| JSON-LD `Physician` | SEO+ |
| Office map / gallery / video intro | Missing |
| “Similar therapists” block | Missing |

**Summary:** Profile is **premium and structured** for a v1 directory — closer to a **modern SaaS listing** than GT’s classic WordPress profile, but missing **map, media, and related listings** that make GT feel “complete.”

---

## 4. Files touched (contrast pass)

- `src/app/globals.css` — semantic tokens
- `src/components/search/*` — sidebar, results, filter header
- `src/app/(main)/therapists/[slug]/page.tsx` — badges, labels, review avatars
- Resources link/button colors → `--link`
- `scripts/a11y-contrast.mjs` — expanded pairs

Deploy when ready: `npx vercel deploy --prod --yes --scope asian-therapist`
