# Deploy Handoff — 2026-10-10

## Status: 10 commits ready, blocked on Vercel deploy permissions

All work below is **committed locally** on `main`, pushed to GitHub, but **not live**
on asiantherapist.app because of a Vercel Hobby-plan deployment block (see below).
This file is for whoever (Cursor, or Rita) picks this up next — likely whichever
tool/account originally had working auto-deploys before this broke.

---

## 1. What's ready to go live (10 commits, oldest → newest)

| Commit | What it does |
|---|---|
| `a53fdde` | Fix broken `{COUNTRIES.length}` string interpolation bug; hide raw clinician count on homepage (was showing "2 clinicians listed") |
| `2484111` | Add 3 clinician-acquisition blog posts (AI discoverability, why list vs generic directories, cross-border licensing) |
| `27918bc` | Document the public search API (`/api/v1/search`) in `llms.txt` for AI crawler discoverability |
| `fe01b1f` | Turn empty search-results state into a clinician signup CTA instead of a dead end |
| `f0e6229` | **Critical fix** — a silent route collision was 404ing *every* `/therapists/{country}/{city}` URL sitewide (e.g. `/therapists/nepal/kathmandu`, `/therapists/india/delhi`). Two dynamic routes collided at the same path depth; moved one to a literal-prefixed path. This was broken in production independent of anything else in this list. |
| `1a5a490` | Add Kupandole/Noida/Anand Vihar neighbourhood pages; **add neighbourhood pages to sitemap.ts** (they were completely missing from the sitemap before this, affecting ~20 pre-existing pages too) |
| `4f760a9` | ~50 more Nepal neighbourhood pages (56 total: Kathmandu, Lalitpur, Pokhara, Biratnagar, Bharatpur) |
| `e677767` | ~35 more India neighbourhood pages (49 total, new coverage for Hyderabad/Kolkata/Pune) |
| `798431c` | Add Hong Kong as a country (was missing entirely despite being selectable at clinician signup) + ~210 neighbourhood pages across Thailand/Pakistan/Philippines/Indonesia/Bangladesh/Sri Lanka/Hong Kong/Myanmar (318 total neighbourhood entries sitewide, verified zero duplicates) |
| `423c231` | Launch **The Practice Room** — `/practice-room`, a monthly mentorship series for early-career private practitioners. Banner CTA on Nepal/India country pages. Nav + footer links. |

All of these are `tsc --noEmit` clean. The route-collision fix (`f0e6229`) and the
sitemap fix (`1a5a490`) are the two most load-bearing — they were silently breaking
SEO/UX across the whole site before this session, not just for new content.

**Open item on the newest commit (`423c231`):** the "Email to join" link on
`/practice-room` points to `mailto:hello@asiantherapist.app`. Confirm that inbox
actually exists and is monitored before promoting the page — if not, either set it
up or swap the link to a real address / form. Not a code bug, just an unverified
assumption.

---

## 2. The deploy block — what's actually wrong

### Symptom
`asiantherapist.app` was stuck serving a 5+ day old cached build. Latest Vercel
deployment (commit `798431c` at the time) shows status **"Blocked"**:

> "The deployment was blocked because the commit author did not have contributing
> access to the project on Vercel. The Hobby Plan does not support collaboration
> for private repositories. Please upgrade to Pro to add team members."

Manually clicking "Redeploy" from the Vercel dashboard **also fails** with the same
block — so this isn't just a webhook/automation problem, it's project-level.

### What's confirmed NOT the problem
- **GitHub side is fine.** Repo is `github.com/ritajasystems-ai/asian-therapist-registry`,
  owned outright by `ritajasystems-ai`. `gh auth status` confirms pushes from this
  machine authenticate as `ritajasystems-ai` — the owner. There is no GitHub
  permissions issue; the commit author (`Rita Ja Systems <ritajasystems@gmail.com>`)
  and the pushing GitHub account are both legitimate owners of the repo.
- **Not a wrong-email issue.** Local git `user.email` is `ritajasystems@gmail.com`,
  matching what the project docs say should own it.

### What this actually is
Vercel's block message is about **Vercel's own project membership**, not GitHub repo
permissions — despite the confusing wording. There are two Vercel projects connected
to the same GitHub repo:

- **`asian-therapist-registry`** (the OLD one) — owns the real domains
  (`asiantherapist.app` / `www.asiantherapist.app`), has all real environment
  variables configured, but is the one that's BLOCKED.
- **`asian-therapist-registry-69zi`** (a NEWER one) — auto-deploys fine, up to date,
  but has **zero environment variables** and **no custom domain** attached.

The owner explicitly does **not** want to migrate domain/env vars to the `-69zi`
project, and does **not** want to pay for Vercel Pro. The goal is to restore free
auto-deploy on the OLD project.

### The lead not yet run down
The owner's hint was **"deployed by Cursor"** — meaning the *last known-working*
deploys (before this broke) were pushed via commits made through the Cursor IDE.
This strongly suggests the OLD Vercel project's "authorized contributor" list is
tied to whatever Vercel account/session Cursor was authenticated as when the
project was first linked — which may be a **different Vercel login** than whoever
is checking the dashboard now, even though the GitHub side is identical.

**Next steps for whoever picks this up (ideally from inside Cursor, where the
previously-working deploy identity lives):**

1. In Cursor (or wherever the original working deploys came from), check what
   Vercel account is logged in / was used to link the project. Compare the email
   against whatever Vercel account is currently viewing the dashboard.
2. On Vercel: `asian-therapist-registry` project → **Settings → Git** → look for a
   "Disconnect" / "Reconnect" option. Disconnecting and reconnecting the GitHub
   integration re-runs the GitHub App authorization handshake and often resolves
   a desynced "who's allowed to push" state — this is the standard free fix when
   the repo and Vercel account are the same person, just desynced, and should be
   tried before anything else.
3. If reconnecting doesn't fix it: check Vercel **Settings → General/Danger Zone**
   for whether the project is on a personal account or was converted to a Vercel
   Team at some point — a stale Team conversion can trigger this exact Hobby-plan
   "needs Pro to add collaborators" message even for a single real owner.
4. Once deploy is unblocked: push these 10 local commits (if not already pushed —
   check `git log origin/main..main`) and confirm the push triggers a real,
   unblocked deployment. Then spot-check `/therapists/nepal/kathmandu`,
   `/therapists/india/delhi`, and `/practice-room` live.

### What was tried and did NOT work
- Manual "Redeploy" from Vercel dashboard — blocked by the same message.
- Migrating to `-69zi` — explicitly rejected by the owner (wants old project fixed,
  not migrated).
- Upgrading to Vercel Pro — explicitly rejected (owner doesn't want to pay).

---

## 3. Also worth checking once unblocked

`.vercel/project.json` was previously flagged (see `REMAINING_WORK.md` if still
present) as possibly pointing to the wrong Vercel team
(`team_ENGiwRc4t8LYeG6NPtUNEEXH` / `bhattafoundation-2340`) instead of the account
that should own this project. Worth a quick sanity check once deploys work again —
may or may not be related to the block above, but hasn't been independently
verified since it was first flagged.
