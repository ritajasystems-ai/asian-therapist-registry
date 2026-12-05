import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendRecoveredListingNotice } from "@/lib/email";

export const maxDuration = 60;

const PLACEHOLDER = "full profile details are being completed";

/** Admin-triggered: email recovered stuck-signup clinicians to finish their profile. */
export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const { data, error } = await sb
    .from("clinicians")
    .select("id, full_name, email, slug, bio")
    .eq("verification_status", "verified")
    .is("deleted_at", null)
    .ilike("bio", `%${PLACEHOLDER}%`);

  const redirect = new URL("/admin/incomplete-profiles", req.url);

  if (error) {
    redirect.searchParams.set("email_error", "1");
    return NextResponse.redirect(redirect);
  }

  let sent = 0;
  let failed = 0;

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
        admin_email: adminEmail,
        action: "email_sent",
        target_id: c.id,
        payload: { kind: "recovered_listing_notice", email: c.email },
      });
    } catch {
      failed++;
    }
  }

  // Also nudge Brundavani's unfinished second account (already has a live listing under another email)
  try {
    await sendRecoveredListingNotice({
      clinicianName: "Ms. Brundavani Medapureddy",
      clinicianEmail: "emoracounselling@gmail.com",
      slug: "ms-brundavani-medapureddy",
    });
    sent++;
  } catch {
    failed++;
  }

  redirect.searchParams.set("emailed", String(sent));
  if (failed) redirect.searchParams.set("email_failed", String(failed));
  return NextResponse.redirect(redirect);
}
