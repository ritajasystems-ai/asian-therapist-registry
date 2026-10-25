import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendClinicianNudge } from "@/lib/email";

// Admin manually nudges a clinician about one unanswered inquiry.
export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const { inquiry_id } = await req.json();
  if (!inquiry_id) {
    return NextResponse.json({ error: "inquiry_id required" }, { status: 400 });
  }

  const sb = getAdminSupabase();
  const { data: inq } = await sb
    .from("inquiries")
    .select("id, patient_name, topic, created_at, replied_at, clinicians(full_name, email, contact_email)")
    .eq("id", inquiry_id)
    .single();

  if (!inq) return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  if (inq.replied_at) return NextResponse.json({ error: "Already answered" }, { status: 400 });

  const clin = Array.isArray(inq.clinicians) ? inq.clinicians[0] : inq.clinicians;
  const to = clin?.email || clin?.contact_email;
  if (!to) return NextResponse.json({ error: "Clinician has no email" }, { status: 400 });

  try {
    await sendClinicianNudge({
      clinicianName: clin?.full_name ?? "there",
      clinicianEmail: to,
      patientName: inq.patient_name,
      topic: inq.topic,
      inquiryDate: inq.created_at,
    });
    await sb
      .from("inquiries")
      .update({ clinician_nudge_sent_at: new Date().toISOString() })
      .eq("id", inquiry_id);
  } catch (e) {
    console.error("admin nudge email failed", e);
    return NextResponse.json({ error: "Email send failed" }, { status: 500 });
  }

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "inquiry_nudge_sent",
    target_id: inquiry_id,
    payload: { clinician: clin?.full_name ?? null },
  });

  return NextResponse.json({ success: true });
}
