import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendRecoveredListingNotice } from "@/lib/email";
import { getProfileGaps, profileGapLabels } from "@/lib/clinician-status";

export const maxDuration = 60;

/** Admin-triggered: email every incomplete verified clinician to finish their profile. */
export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const { data, error } = await sb
    .from("clinicians")
    .select(
      "id, full_name, email, slug, bio, specialties, countries_served, serve_global, photo_url, city, languages, verification_status",
    )
    .eq("verification_status", "verified")
    .is("deleted_at", null);

  const redirect = new URL("/admin/incomplete-profiles", req.url);

  if (error) {
    redirect.searchParams.set("email_error", "1");
    return NextResponse.redirect(redirect);
  }

  const incomplete = (data ?? []).filter((c) => {
    const gaps = getProfileGaps(c);
    const noCity = !c.city || !String(c.city).trim();
    const noLangs = !Array.isArray(c.languages) || c.languages.length === 0;
    return gaps.length > 0 || noCity || noLangs;
  });

  let sent = 0;
  let failed = 0;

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
        admin_email: adminEmail,
        action: "email_sent",
        target_id: c.id,
        payload: { kind: "complete_profile_nudge", email: c.email, missingLabels },
      });
    } catch {
      failed++;
    }
  }

  redirect.searchParams.set("emailed", String(sent));
  if (failed) redirect.searchParams.set("email_failed", String(failed));
  return NextResponse.redirect(redirect);
}
