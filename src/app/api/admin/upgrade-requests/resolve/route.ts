import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  await requireAdmin();
  const { request_id, clinician_id, tier, action } = await req.json();
  const sb = getAdminSupabase();

  // Get clinician info
  const { data: c } = await sb
    .from("clinicians")
    .select("full_name, email, subscription_tier")
    .eq("id", clinician_id)
    .single();

  if (action === "approve") {
    // Update clinician tier
    await sb.from("clinicians").update({ subscription_tier: tier }).eq("id", clinician_id);
    // Mark request resolved
    await sb.from("upgrade_requests")
      .update({ status: "approved", resolved_at: new Date().toISOString() })
      .eq("id", request_id);

    // Email clinician
    if (c) {
      const tierLabel = tier === "featured" ? "Featured (NPR 2,499/mo)" : "Professional (NPR 999/mo)";
      await sendEmail({
        to: c.email,
        subject: `Your plan has been upgraded — AsianTherapist`,
        html: `
          <p>Hi ${c.full_name},</p>
          <p>Great news! Your AsianTherapist listing has been upgraded to <strong>${tierLabel}</strong>. Your profile now has enhanced visibility across the directory.</p>
          <p><a href="https://asiantherapist.app/dashboard/clinician" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">View your dashboard →</a></p>
          <p>— The AsianTherapist Team</p>
        `,
      });
    }
  } else {
    // Mark rejected
    await sb.from("upgrade_requests")
      .update({ status: "rejected", resolved_at: new Date().toISOString() })
      .eq("id", request_id);

    if (c) {
      await sendEmail({
        to: c.email,
        subject: `About your upgrade request — AsianTherapist`,
        html: `
          <p>Hi ${c.full_name},</p>
          <p>We reviewed your upgrade request but weren't able to process it at this time. Please reply to this email or contact <a href="mailto:support@asiantherapist.app">support@asiantherapist.app</a> and we'll help you sort it out.</p>
          <p>— The AsianTherapist Team</p>
        `,
      });
    }
  }

  return NextResponse.json({ ok: true });
}
