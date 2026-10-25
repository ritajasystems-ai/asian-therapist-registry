# Resource library — content gap backlog

**Status:** Phase 3 UX + GT parity self-help **2026-10-16** (**56** total resources).

## Phase 3 (this build)

- **Public preview:** Hub thumbnails + clipped worksheet preview on detail (logged-out clinical handouts).
- **Public full read:** Selected guides/psychoeducation (`publicFullView`) readable without login; print/download still needs free clinician account.
- **Related resources** on detail pages (tags + category, or `relatedSlugs`).
- **Download fix:** PDF/Word links only when `hasStaticPdf` / `hasStaticDocx` — use **Print / save as PDF** until files are dropped in `public/resources/files/`.
- **New worksheets:** DBT GIVE & FAST · CBT core beliefs · Substance harm reduction · **Self-help exercises** (GT parity).

## Still open (Phase 4)

- Branded **PDF/DOCX** per slug (`hasStaticPdf: true` in manifest when published).
- `npm run a11y:contrast` for token pairs (script added; expand pairs as UI changes).
- Optional PNG preview images (CSS thumbnail is live).
- Hindi / Nepali / Tamil for top 10 handouts.
- Patient-only hub slice (no clinician signup) — partial via `publicFullView` list.

## Phase 2 recap

GT parity, differentiator, parenting, pro wellbeing — see git history / `manifest-gap.ts`.
