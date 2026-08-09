# AsianTherapist Registry — Remaining Work (handoff, 2026-08-09)

Context: resumed this session to check project status. Found it much further along than
last-known memory suggested (33 commits, all pushed, working tree clean). While investigating
one open item (email deliverability), hit a Vercel account/ownership confusion that needs the
original agent/session to resolve, since they have the history of how it was actually set up.

## Open items, in priority order

### 1. Resolve Vercel account/ownership confusion (blocker for #2)
- `CLAUDE.md` in this repo states the project deploys under the **ritajasystems@gmail.com**
  Vercel account (NOT bhattafoundation-2340), and that `npx vercel deploy` must never be used
  locally because the CLI is logged into the wrong account.
- However, `.vercel/project.json` in this repo currently shows:
  ```json
  {"projectId":"prj_UB0u7dtxQNSlg2fzt6cj5QItrnN1","orgId":"team_ENGiwRc4t8LYeG6NPtUNEEXH","projectName":"asian-therapist-registry"}
  ```
  `team_ENGiwRc4t8LYeG6NPtUNEEXH` is the **bhattafoundation-2340** team — the account
  CLAUDE.md says is wrong.
- Tried resolving `prj_UB0u7dtxQNSlg2fzt6cj5QItrnN1` under that team via the Vercel API/MCP —
  got a 404. So either the project was moved/deleted, the local `.vercel/` link is stale, or
  the connected API token's scope doesn't cover it.
- **Action needed:** log into Vercel directly (both bhattafoundation-2340 and
  ritajasystems@gmail.com if you have access to both) and confirm which account/team actually
  owns the live `asian-therapist-registry` project serving asiantherapist.app. Update
  `CLAUDE.md` and `.vercel/project.json` to match reality once confirmed — right now they
  contradict each other and neither has been verified against the live dashboard.
- If a fresh Vercel MCP connection is needed for the correct account, that requires
  re-authorizing via claude.ai connector settings (user-side action, can't be done from a
  session).

### 2. Verify transactional email works in production
- Code was switched from Resend to **Gmail SMTP via nodemailer** (`src/lib/email.ts`), sending
  from `hello@asiantherapist.app`. Needs env vars `GMAIL_USER` and `GMAIL_APP_PASSWORD`.
- `CLAUDE.md` was still listing the old `RESEND_API_KEY` requirement — **already fixed** in
  this session (see below), but the actual env vars have NOT been confirmed as set in the
  live Vercel project (blocked on #1 — need to know which account/dashboard to check).
- Once #1 is resolved: check Settings → Environment Variables (Production scope) for
  `GMAIL_USER` and `GMAIL_APP_PASSWORD`. If missing, add them (Gmail app password required,
  not the regular account password) and confirm `CRON_SECRET` is also set.
- To actually confirm email *sends* (not just that vars exist), the safest test is submitting
  a real inquiry against the test clinician (Riya Pradhan, slug `riya-pradhan`) — this creates
  real DB rows and sends a real email, so get explicit user go-ahead before doing this.

### 3. Audit `/api/v1`
- Found `src/app/api/v1/` in the route tree during this session but did not investigate it.
- Unknown: what it exposes, whether it's authenticated, whether it's documented anywhere,
  whether it's intentional public API surface (the project memory mentions "public search API"
  as a planned AI-discoverability feature, so this may be that) or forgotten scaffolding.
- **Action needed:** read through `src/app/api/v1/**` and determine purpose + auth posture.
  If it's meant to be public, make sure it's documented (e.g. in `public/llms.txt` or a docs
  page); if it leaks anything sensitive, lock it down.

## Already done this session (no action needed)
- Fixed stale `CLAUDE.md` deploy checklist: replaced `RESEND_API_KEY` references with
  `GMAIL_USER` / `GMAIL_APP_PASSWORD`, updated the "common failure modes" section to match
  the current email implementation.
- Updated the auto-memory file (`project_asian_therapist_registry.md`) — it was frozen at
  2026-08-06 and listed several already-shipped features (hyperlocal pages, blog phases 2/3,
  pricing page, /for-clinicians, /about, full admin panel, Gmail SMTP switch) as still open.
  Now reflects verified git state as of 2026-08-09.

## Notes for whoever picks this up
- Don't trust `CLAUDE.md`'s Vercel account claim OR the local `.vercel/project.json` blindly —
  both were found to disagree with each other this session. Verify against the live dashboard
  first.
- Repo is otherwise healthy: `git status` clean, all commits pushed to `origin/main`,
  production responds 200 at `https://www.asiantherapist.app/therapists`.
