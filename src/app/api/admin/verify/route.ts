import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail, sendRejectionEmail, sendPauseNotice } from "@/lib/email";

const STATUS_BY_ACTION: Record<string, string> = {
  approve: "verified",
  reject: "rejected",
  pause: "paused",
};

function isIncomplete(c: { bio: string | null; specialties: string[] | null; countries_served: string[] | null; serve_global: boolean | null }) {
  const missingBio = !c.bio || !c.bio.trim();
  const missingSpecs = !c.specialties || c.specialties.length === 0;
  const missingCountry = !c.serve_global && (!c.countries_served || c.countries_served.length === 0);
  return missingBio || missingSpecs || missingCountry;
}

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const action = formData.get("action") as string;
  const reason = (formData.get("reason") as string | null)?.trim() || null;
  const redirectTo = (formData.get("redirect_to") as string | null) || "/admin/verification";

  if (!id || !(action in STATUS_BY_ACTION)) {
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  const newStatus = STATUS_BY_ACTION[action];

  // Fetch clinician details before updating so we can email them and check completeness
  const { data: clinician } = await sb
    .from("clinicians")
    .select("full_name, email, slug, bio, specialties, countries_served, serve_global")
    .eq("id", id)
    .single();

  if (!clinician) {
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  // Refuse to publish an incomplete profile — force the admin to request details or reject/pause instead
  if (action === "approve" && isIncomplete(clinician)) {
    const url = new URL(redirectTo, req.url);
    url.searchParams.set("error", "incomplete_profile");
    return NextResponse.redirect(url);
  }

  await sb.from("clinicians").update({
    verification_status: newStatus,
    rejection_reason: action === "reject" ? reason : null,
    pause_reason: action === "pause" ? reason : null,
  }).eq("id", id);

  // Audit log
  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: `clinician_${newStatus}`,
    target_id: id,
    payload: { action, reason },
  });

  // Send email notification to the clinician
  if (clinician.email) {
    try {
      if (action === "approve") {
        await sendEmail({
          to: clinician.email,
          subject: "Your AsianTherapist profile is now verified ✓",
          html: `<p>Hi ${clinician.full_name ?? "there"},</p>
<p>Great news — your license has been verified and your profile is now <strong>live</strong> on AsianTherapist. Patients can now find and contact you.</p>
<p><a href="https://asiantherapist.app/therapists/${clinician.slug}" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">View my profile</a></p>
<p>You can manage your inquiries, update your profile, and track reviews from your <a href="https://asiantherapist.app/dashboard/clinician">dashboard</a>.</p>
<p>Thank you for joining AsianTherapist — we&rsquo;re glad to have you.</p>
<p>— The AsianTherapist Team</p>`,
        });
      } else if (action === "reject") {
        await sendRejectionEmail({
          clinicianName: clinician.full_name ?? "there",
          clinicianEmail: clinician.email,
          reason,
        });
      } else if (action === "pause") {
        await sendPauseNotice({
          clinicianName: clinician.full_name ?? "there",
          clinicianEmail: clinician.email,
          reason,
        });
      }
    } catch (emailErr) {
      console.error("Failed to send verification email:", emailErr);
      // Non-fatal — status already updated
    }
  }

  return NextResponse.redirect(new URL(redirectTo, req.url));
}
