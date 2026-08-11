import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const action = formData.get("action") as string;

  if (!id || !["approve", "reject"].includes(action)) {
    return NextResponse.redirect(new URL("/admin/verification", req.url));
  }

  const newStatus = action === "approve" ? "verified" : "rejected";

  // Fetch clinician details before updating so we can email them
  const { data: clinician } = await sb
    .from("clinicians")
    .select("full_name, email, slug")
    .eq("id", id)
    .single();

  await sb.from("clinicians").update({ verification_status: newStatus }).eq("id", id);

  // Audit log
  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: `clinician_${newStatus}`,
    target_id: id,
    payload: { action },
  });

  // Send email notification to the clinician
  if (clinician?.email) {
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
      } else {
        await sendEmail({
          to: clinician.email,
          subject: "Update on your AsianTherapist verification",
          html: `<p>Hi ${clinician.full_name ?? "there"},</p>
<p>We were unable to verify your license with the details provided. This may be because the license number or issuing council didn&rsquo;t match our records.</p>
<p>Please <a href="https://asiantherapist.app/verify-credentials">re-submit your credentials</a> with the correct details, or reply to this email if you believe this is an error.</p>
<p>— The AsianTherapist Team</p>`,
        });
      }
    } catch (emailErr) {
      console.error("Failed to send verification email:", emailErr);
      // Non-fatal — status already updated
    }
  }

  return NextResponse.redirect(new URL("/admin/verification", req.url));
}
