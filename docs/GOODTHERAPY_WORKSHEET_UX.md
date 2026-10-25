# GoodTherapy worksheet UX — audit (2026-10-16)

Reference URLs browsed live:

- Hub: [worksheets-resources.html](https://www.goodtherapy.org/worksheets-resources.html) — 4 topic tiles (Anxiety, Depression, Guides, Parenting)
- Category: [worksheets.html?catID=1](https://www.goodtherapy.org/worksheets.html?catID=1) — grid of **PDF first-page thumbnail images** + title links
- Detail: [worksheet-categories-detail.html?ID=1](https://www.goodtherapy.org/worksheet-categories-detail.html?ID=1) (Cognitive Distortions)

## GoodTherapy pattern

| Step | Behavior |
|------|------------|
| Hub | Topic photo tiles → category list |
| Category | **Visible PDF thumbnail** per worksheet (no click required to see preview image) |
| Detail | Short **psychoeducation article** + **large PDF thumbnail** beside text (always visible) |
| Download | **Email gate** (email + first + last name) → “Get The Worksheets” → PDF links **emailed** (not instant file) |
| Bundle | One form lists **many related PDFs** in the same download pack |
| Pro hub | [for-professionals.html](https://www.goodtherapy.org/for-professionals.html) is **articles**, not the worksheet grid |

## AsianTherapist alignment (implemented)

| GT | AsianTherapist |
|----|----------------|
| PDF thumb on category | CSS document thumb on hub cards + **large thumb** on detail |
| Thumb visible without click | **Two-column detail**: copy + thumb on load |
| Inline preview | **Scrollable clipped HTML** worksheet below fold |
| Email for PDF | **Free clinician account** (directory signup) — better fit for pro library |
| Separate preview vs download | **View full preview** modal vs **Print/PDF/Word** → signup modal |
| Membership | GT “Sign up and Get Listed” separate from worksheet email |

## Worksheet inventory (2026-10-16)

- GT’s public pack is ~11 PDFs across anxiety/depression/guides/parenting (email bundle).
- AsianTherapist: **56** resources; GT **Self Help Exercises** covered by slug `self-help-exercises-worksheet` (`publicFullView`).

## Still different (optional Phase 4)

- Branded **PNG/PDF first-page** thumbs (replace CSS mock)
- Email instant PDF option for patient-facing subset
- “Saved worksheets” (GT header heart)
