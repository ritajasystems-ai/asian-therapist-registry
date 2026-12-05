import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { sendRecoveredListingNotice } from "@/lib/email";
import { getProfileGaps, profileGapLabels } from "@/lib/clinician-status";

export const maxDuration = 60;

/** Email incomplete verified clinicians to finish profile. Auth: Bearer CRON_SECRET. */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getAdminSupabase();
  const { data, error } = await sb
    .from("clinicians")
    .select(
      "id, full_name, email, slug, bio, specialties, countries_served, serve_global, photo_url, city, languages",
    )
    .eq("verification_status", "verified")
    .is("deleted_at", null);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const incomplete = (data ?? []).filter((c) => {
    const gaps = getProfileGaps(c);
    const noCity = !c.city || !String(c.city).trim();
    const noLangs = !Array.isArray(c.languages) || c.languages.length === 0;
    return gaps.length > 0 || noCity || noLangs;
  });

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const c of incomplete) {
    if (!c.email || !c.slug) continue;
    const gaps = getProfileGaps(c);
    const gapText = profileGapLabels(gaps);
    const labels = [
      ...(gapText ? gapText.split(", ") : []),
      ...(!c.city || !String(c.city).trim() ? ["city"] : []),
      ...(!Array.isArray(c.languages) || c.languages.length === 0 ? ["languages"] : []),
    ];
    const missingLabels = [...new Set(labels.filter(Boolean))];
    try {
      await sendRecoveredListingNotice({
        clinicianName: c.full_name ?? "there",
        clinicianEmail: c.email,
        slug: c.slug,
        missingLabels,
      });
      sent++;
      await sb.from("audit_log").insert({
        admin_email: "system:cron-notify-incomplete",
        action: "email_sent",
        target_id: c.id,
        payload: { kind: "complete_profile_nudge", email: c.email, missingLabels },
      });
    } catch (e) {
      failed++;
      errors.push(`${c.email}: ${e instanceof Error ? e.message : "send failed"}`);
    }
  }

  return NextResponse.json({
    candidates: incomplete.length,
    sent,
    failed,
    errors: errors.slice(0, 10),
  });
}
