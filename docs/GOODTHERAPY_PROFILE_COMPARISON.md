# Clinician profile — GoodTherapy vs AsianTherapist

**Reference (live):** [Stephanie Groom, LMFT — GoodTherapy](https://www.goodtherapy.org/therapists/profile/stephanie-groom-20170930?sup=1)  
**Ours (live):** [Dr. Riya Pradhan — AsianTherapist](https://www.asiantherapist.app/therapists/riya-pradhan)

Audit date: 2026-10-16 (browser + code review).

---

## 1. First impression (layout & “premium”)

| Dimension | GoodTherapy | AsianTherapist |
|-----------|-------------|----------------|
| **Canvas** | Light grey page, white content — reads like a **medical directory** | **Dark** site chrome (`--ground` / `--surface`) — modern app, less “clinical brochure” |
| **Photo** | **Large square** headshot (~120px+), rounded corners, left-aligned with name block | **Small circle** (80px) overlapping teal gradient — or **initials placeholder** if no upload |
| **Hero** | Name + location + **icon facts** (profession, language, **phone**) in one band | Gradient strip + name + credential line + **chip badges** |
| **Density** | Airy; long-form prose | Card stack (About → 2×2 grids → reviews) — structured but **busy** |
| **Chrome** | Profile-focused header (breadcrumbs only) | Full **search header + filter strip** on every profile — competes with content |

**Gap:** GT’s premium feel is mostly **light theme + big photo + minimal chrome**. We win on **structure and cultural chips**, lose on **photo prominence and calm whitespace**.

---

## 2. Information architecture

### GoodTherapy

1. Breadcrumbs: Home → Find → US → CA → City → Name  
2. **Save** (bookmark) top-right  
3. **Status pills:** Accepting · Verified · Featured · Telehealth  
4. **Sticky tabs:** About · Expertise · Media · Location (in-page anchors)  
5. Long narrative sections:
   - My Approach to Therapy  
   - My Practice & Services  
   - Specific Issue(s) I'm Skilled at Helping With  
   - Expertise & Specialties (grouped: age groups, services, concerns, approaches)  
6. **Expertise:** many tags + “+ 32 more”; modalities link to taxonomy pages  
7. **Gallery:** office / therapy room / waiting room photos  
8. **Location:** street address, **Google Maps**, accessibility info  
9. Sidebar: **Message** + **Call** + **At a Glance** (fees, payment, etc.) + link to other therapists in city  

### AsianTherapist

1. No profile breadcrumbs  
2. Save only on **search results** (not on profile)  
3. Badges: Verified, location, **ethnicity**, rating — no dedicated **Telehealth** / **Featured** pill on hero  
4. No tab nav — scroll through cards  
5. Sections: About → Specialties / Approaches → Languages / Formats → Practice details → **Reviews**  
6. Tags in chips (no expand, no SEO links to issue pages)  
7. **No gallery / video** (premium tier has LinkedIn/YouTube/TikTok links only)  
8. **No map**; location as text chip only  
9. Sticky sidebar: **fee header** + formats + **inquiry form** (+ response-time stats when data exists) — **no phone/email/website** (by design)  

---

## 3. Contact & conversion

| Feature | GoodTherapy | AsianTherapist |
|---------|-------------|----------------|
| Phone on profile | **Yes** (click-to-call) | **No** (platform inquiry) |
| Personal website | **Visit Website** | Not shown (unless social URLs on premium) |
| Primary CTA | Message + Call | **Send inquiry** (full form) |
| Message flow | Shorter “Message” entry | Long form (name, email, phone, topic, format, message) |
| Trust | Directory brand + verified listing | **Manual verification** + reviews + response metrics |

**Tradeoff:** We optimize **quality of lead + privacy**; GT optimizes **instant contact**. For premium *patient* UX, consider **Message** as step 1 with optional phone reveal after inquiry accepted.

---

## 4. Media & trust signals

| Signal | GoodTherapy | AsianTherapist |
|--------|-------------|----------------|
| Professional photo | Expected, large | Optional; many listings still **initials** |
| Office / environment | Gallery | Missing |
| Video intro | Media tab | YouTube link only (premium) |
| Reviews | Less prominent on this sample | **Dedicated reviews block** + aggregate rating |
| Credentials in title | In H1 (M.S LMFT) | Subline under name |
| License # | Not on public page | Admin-verified, not displayed |

---

## 5. Where we are **ahead** (keep)

- **Ethnicity / language / diaspora** chips — core product story  
- **Structured JSON-LD** (`Physician`)  
- **Inquiry analytics** (median response time, reply rate on profile when n≥3)  
- **Session formats** + multi-tier fees in sidebar  
- **Reviews** with moderation  
- **Global / countries served** in practice details  

---

## 6. Gap backlog (priority for GT-level profile UX)

### P0 — Visual parity (highest impact)

1. ~~**Hero redesign**~~ — **Done (local):** 140px square photo, light `.profile-directory-page`, no gradient band.  
2. **Require photo** before verification — still open (ui-avatars fallback remains).  
3. ~~**Profile chrome**~~ — **Done:** filter strip hidden on clinician profiles; **breadcrumbs** added.  
4. ~~**Status pills**~~ — **Done:** Accepting · Verified · Featured · Online.  
5. ~~**Save** on profile~~ — **Done.**  
6. ~~**At a glance** sidebar~~ — **Done (partial).**  
7. ~~**Section tabs** (anchor nav)~~ — **Done:** About · Expertise · Reviews · Contact.

### P1 — Content depth & navigation

6. **Sticky tabs:** About · Expertise · Reviews · Location (anchor scroll).  
7. **Bio templates:** split long bio into GT-style headings (Approach · Who I help · Services) — either clinician-authored or auto from fields.  
8. **Expertise expand:** “+ N more” for specialties/approaches; link tags to `/search?specialty=…`.  
9. **At a Glance** card in sidebar (profession, languages, fees, formats, accepting) — duplicate key facts above the form.  
10. **Similar therapists:** “Others in Kathmandu” / same language (3 cards).

### P2 — Location & media

11. **Gallery:** 1–3 office/session photos (Supabase storage).  
12. **Map embed** (city-level if no street address).  
13. **Public website URL** field + display next to social.  
14. **Accessibility** blurb (optional field).

### P3 — Contact model (product decision)

15. Optional **click-to-call** or **masked phone** for clinicians who opt in.  
16. **Two-step inquiry:** short message first, full form second (GT-style lower friction).

---

## 7. Suggested “north star” mock (one sentence)

**GoodTherapy layout** (light hero, big photo, tabs, map, gallery, at-a-glance sidebar) **+ AsianTherapist data** (ethnicity, languages, verification, response stats, cultural search) **+ our inquiry funnel** (unless clinician enables direct call).

---

## 8. Engineering touchpoints (when implementing)

- `src/app/(main)/therapists/[slug]/page.tsx` — hero, sections, sidebar  
- `Header.tsx` — conditional hide quick filters on profile routes  
- `edit-profile` — photo min size, gallery uploads, website URL, office address  
- New: `ProfileTabs.tsx`, `ProfileBreadcrumbs.tsx`, `SimilarTherapists.tsx`  

No code changes in this doc-only audit unless product picks a phase (recommend **P0 hero + chrome + save** first).
