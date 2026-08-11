import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

  const { requested_tier } = await req.json();
  if (!["professional", "featured"].includes(requested_tier))
    return NextResponse.json({ error: "Invalid tier" }, { status: 400 });

  const admin = getAdminSupabase();
  const { data: c } = await admin
    .from("clinicians")
    .select("id, full_name, email, subscription_tier")
    .eq("email", user.email)
    .single();

  if (!c) return NextResponse.json({ error: "Clinician not found" }, { status: 404 });

  // Insert upgrade request
  await admin.from("upgrade_requests").insert({
    clinician_id: c.id,
    clinician_name: c.full_name,
    clinician_email: c.email,
    requested_tier,
    current_tier: c.subscription_tier,
    status: "pending",
  });

  // Email admin
  const tierLabel = requested_tier === "featured" ? "Featured (NPR 2,499/mo)" : "Professional (NPR 999/mo)";
  await sendEmail({
    to: process.env.ADMIN_EMAILS?.split(",")[0] ?? "support@asiantherapist.app",
    subject: `Upgrade request — ${c.full_name} → ${requested_tier}`,
    html: `
      <p><strong>${c.full_name}</strong> (${c.email}) has requested an upgrade from <strong>${c.subscription_tier}</strong> to <strong>${tierLabel}</strong>.</p>
      <p><a href="https://asiantherapist.app/admin/clinicians/${c.id}" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">View &amp; approve in admin →</a></p>
    `,
  });

  // Email clinician confirmation
  await sendEmail({
    to: c.email,
    subject: `We received your upgrade request — AsianTherapist`,
    html: `
      <p>Hi ${c.full_name},</p>
      <p>We received your request to upgrade to <strong>${tierLabel}</strong>. Our team will process this within 24 hours and email you once it's done.</p>
      <p>If you have any questions, reply to this email or contact <a href="mailto:support@asiantherapist.app">support@asiantherapist.app</a>.</p>
      <p>— The AsianTherapist Team</p>
    `,
  });

  return NextResponse.json({ ok: true });
}
