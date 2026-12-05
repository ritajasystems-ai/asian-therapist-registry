import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { sendRecoveredListingNotice } from "@/lib/email";

export const maxDuration = 60;

const PLACEHOLDER =
  "full profile details are being completed";

/**
 * One-shot / repeatable: email clinicians whose listing was recovered from a
 * stuck signup (placeholder bio). Auth: Bearer CRON_SECRET.
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getAdminSupabase();
  const { data, error } = await sb
    .from("clinicians")
    .select("id, full_name, email, slug, bio")
    .eq("verification_status", "verified")
    .is("deleted_at", null)
    .ilike("bio", `%${PLACEHOLDER}%`);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let sent = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const c of data ?? []) {
    if (!c.email || !c.slug) continue;
    try {
      await sendRecoveredListingNotice({
        clinicianName: c.full_name ?? "there",
        clinicianEmail: c.email,
        slug: c.slug,
      });
      sent++;
      await sb.from("audit_log").insert({
        admin_email: "system:cron-notify-recovered",
        action: "email_sent",
        target_id: c.id,
        payload: { kind: "recovered_listing_notice", email: c.email },
      });
    } catch (e) {
      failed++;
      errors.push(`${c.email}: ${e instanceof Error ? e.message : "send failed"}`);
    }
  }

  return NextResponse.json({
    candidates: data?.length ?? 0,
    sent,
    failed,
    errors: errors.slice(0, 10),
  });
}
