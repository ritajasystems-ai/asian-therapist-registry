import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendDetailsRequest } from "@/lib/email";

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const message = (formData.get("message") as string | null)?.trim();
  const redirectTo = (formData.get("redirect_to") as string | null) || "/admin/clinicians";

  if (!id || !message) {
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  const { data: clinician } = await sb
    .from("clinicians")
    .select("full_name, email")
    .eq("id", id)
    .single();

  if (clinician?.email) {
    try {
      await sendDetailsRequest({
        clinicianName: clinician.full_name ?? "there",
        clinicianEmail: clinician.email,
        message,
      });
    } catch (emailErr) {
      console.error("Failed to send details request email:", emailErr);
    }
  }

  // Mark as awaiting response (tolerates the column not existing yet)
  try {
    await sb.from("clinicians").update({ details_requested_at: new Date().toISOString() }).eq("id", id);
  } catch { /* pre-migration — tracking silently skipped */ }

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "clinician_details_requested",
    target_id: id,
    payload: { message: message.slice(0, 500) },
  });

  return NextResponse.redirect(new URL(redirectTo, req.url));
}
