"""Build clinician outreach list files from local Downloads CSV exports."""
import csv
import glob
import os
from pathlib import Path

DOWNLOADS = Path(r"C:\Users\ASUSAS\Downloads")
OUT_DIR = Path(__file__).resolve().parents[1] / "docs"


def safe(s: str | None) -> str:
    return (s or "").strip()


def main() -> None:
    ab_emails: dict[str, dict[str, str]] = {}
    for p in DOWNLOADS.glob("abandoned-signups*.csv"):
        if "shortlist" in p.name:
            continue
        with p.open(newline="", encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                e = safe(row.get("email")).lower()
                if not e or "@" not in e:
                    continue
                ab_emails[e] = {
                    "name": safe(row.get("name")),
                    "email": e,
                    "phone": safe(row.get("phone")),
                    "country": safe(row.get("country") or row.get("detected_country")),
                    "practice": safe(row.get("practice")),
                    "source": p.name,
                }

    shortlist: list[dict[str, str]] = []
    for p in DOWNLOADS.glob("abandoned-signups-shortlist*.csv"):
        with p.open(newline="", encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                e = safe(row.get("email")).lower()
                if not e:
                    continue
                shortlist.append(
                    {
                        "name": safe(row.get("name")),
                        "email": e,
                        "phone": safe(row.get("phone")),
                        "practice": safe(row.get("practice")),
                        "country": safe(row.get("country")),
                        "source": p.name,
                    }
                )

    contacts: list[dict[str, str]] = []
    seen: set[str] = set()
    export_path = DOWNLOADS / "ExportContacts.csv"
    if export_path.is_file():
        with export_path.open(newline="", encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                e = safe(row.get("Email") or row.get("Email1")).lower()
                if not e or e in seen:
                    continue
                seen.add(e)
                contacts.append(
                    {
                        "name": safe(row.get("Name")),
                        "email": e,
                        "phone": safe(row.get("Phone") or row.get("Phone1")),
                        "company": safe(row.get("Company")),
                    }
                )

    combo = sorted(set(r["email"] for r in shortlist) | set(ab_emails.keys()))

    lines: list[str] = [
        "CLINICIAN OUTREACH — EMAIL LIST + PATHS",
        "Generated: 2026-10-16",
        "",
        "SOURCE FILES ON THIS PC:",
        f"  1) {export_path}  ({len(contacts)} unique emails — general contact export)",
        f"  2) {DOWNLOADS / 'abandoned-signups-shortlist-2026-09-04.csv'}  (Ritaja hand-picked leads)",
        "  3) Downloads/abandoned-signups-*.csv  (Ritaja signup forensics exports)",
        "",
        "NOTE: ExportContacts may include patients and non-clinicians.",
        "For AsianTherapist signup outreach, start with SECTION A + B.",
        "Use BCC or individual sends — do not expose everyone's email in To:.",
        "",
        "=" * 60,
        "SECTION A — RITAJA SIGNUP SHORTLIST (recommended first wave)",
        "=" * 60,
    ]
    for r in shortlist:
        lines.append(
            f"{r['email']}\t{r['name']}\t{r['country']}\t{r['phone']}\t{r['practice']}"
        )

    lines.extend(
        [
            "",
            "=" * 60,
            "SECTION B — RITAJA ABANDONED SIGNUPS WITH EMAIL (deduped)",
            "=" * 60,
        ]
    )
    for e in sorted(ab_emails.keys()):
        r = ab_emails[e]
        lines.append(
            f"{r['email']}\t{r['name']}\t{r['country']}\t{r['phone']}\t{r['practice']}\t{r['source']}"
        )

    lines.extend(
        [
            "",
            "=" * 60,
            "SECTION C — EMAIL ONLY (shortlist + abandoned, copy/paste)",
            "=" * 60,
        ]
    )
    lines.extend(combo)

    lines.extend(
        [
            "",
            "=" * 60,
            "SECTION D — ALL ExportContacts.csv EMAILS (one per line)",
            "=" * 60,
        ]
    )
    lines.extend(c["email"] for c in contacts)

    out = OUT_DIR / "CLINICIAN_OUTREACH_LIST_2026-10-16.txt"
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")

    out2 = OUT_DIR / "CLINICIAN_OUTREACH_RITAJA_LEADS_ONLY.txt"
    ritaja_lines = [
        "# Ritaja-related leads only (shortlist + abandoned signups)",
        "# Format: email\\tname\\tcountry",
        "",
    ]
    for r in shortlist:
        ritaja_lines.append(f"{r['email']}\t{r['name']}\t{r['country']}")
    ritaja_lines.append("")
    ritaja_lines.append("# --- abandoned (deduped) ---")
    for e in sorted(ab_emails.keys()):
        r = ab_emails[e]
        ritaja_lines.append(f"{r['email']}\t{r['name']}\t{r['country']}")
    ritaja_lines.append(f"\n# Total unique Ritaja-lead emails: {len(combo)}\n")
    out2.write_text("\n".join(ritaja_lines) + "\n", encoding="utf-8")

    print(f"Wrote {out}")
    print(f"Wrote {out2}")
    print(f"Ritaja unique emails: {len(combo)}")
    print(f"ExportContacts unique emails: {len(contacts)}")


if __name__ == "__main__":
    main()
