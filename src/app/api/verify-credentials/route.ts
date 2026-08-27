import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const { license_number, issuing_council } = body as Record<string, string>;
  if (!license_number?.trim() || !issuing_council?.trim()) {
    return NextResponse.json({ error: "license_number and issuing_council are required" }, { status: 400 });
  }

  const admin = getAdminSupabase();
  const { data: clinician, error } = await admin
    .from("clinicians")
    .update({
      license_number: license_number.trim(),
      license_council: issuing_council.trim(),
      verification_status: "pending",
    })
    .eq("email", user.email)
    .select("full_name, slug, id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Resubmitting credentials answers an outstanding details request
  try {
    await admin.from("clinicians").update({ details_requested_at: null }).eq("id", clinician.id);
  } catch { /* pre-migration — skip */ }

  // Notify admins about new credential submission
  const adminEmails = (process.env.ADMIN_EMAILS ?? "").split(",").map(e => e.trim()).filter(Boolean);
  if (adminEmails.length > 0) {
    try {
      await sendEmail({
        to: adminEmails.join(","),
        subject: `New credential submission — ${clinician?.full_name ?? user.email}`,
        html: `<p>A clinician has submitted credentials for verification:</p>
<ul>
  <li><strong>Name:</strong> ${clinician?.full_name ?? "Unknown"}</li>
  <li><strong>License number:</strong> ${license_number.trim()}</li>
  <li><strong>Issuing council:</strong> ${issuing_council.trim()}</li>
</ul>
<p><a href="https://asiantherapist.app/admin/verification" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">Review in admin panel</a></p>`,
      });
    } catch (emailErr) {
      console.error("Failed to notify admins of credential submission:", emailErr);
      // Non-fatal
    }
  }

  return NextResponse.json({ ok: true });
}
