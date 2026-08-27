import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { sendReplyNotification } from "@/lib/email";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Auth check
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const adminSupabase = getAdminSupabase();

    // Look up clinician by user email
    const { data: clinician } = await adminSupabase
      .from("clinicians")
      .select("id")
      .eq("email", user.email)
      .single();

    if (!clinician) {
      return NextResponse.json({ error: "Clinician not found." }, { status: 403 });
    }

    // Verify inquiry belongs to this clinician
    const { data: inquiry } = await adminSupabase
      .from("inquiries")
      .select("id, clinician_id, patient_name, patient_email")
      .eq("id", id)
      .single();

    if (!inquiry || inquiry.clinician_id !== clinician.id) {
      return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
    }

    const body = await req.json();
    const { body: replyBody } = body;

    if (!replyBody?.trim()) {
      return NextResponse.json({ error: "Reply body is required." }, { status: 400 });
    }

    // Insert reply message
    const { error: msgErr } = await adminSupabase
      .from("inquiry_messages")
      .insert({
        inquiry_id: id,
        sender: "clinician",
        body: replyBody.trim(),
      });

    if (msgErr) {
      console.error("reply insert error", msgErr);
      return NextResponse.json({ error: "Failed to save reply." }, { status: 500 });
    }

    // Update inquiry status; keep the FIRST replied_at so response-time
    // metrics measure time to first response, not the latest message
    await adminSupabase
      .from("inquiries")
      .update({ status: "replied", replied_at: new Date().toISOString() })
      .eq("id", id)
      .is("replied_at", null);
    await adminSupabase
      .from("inquiries")
      .update({ status: "replied" })
      .eq("id", id);

    // Notify patient by email — non-fatal
    try {
      const { data: clin } = await adminSupabase
        .from("clinicians")
        .select("full_name")
        .eq("id", clinician.id)
        .single();
      await sendReplyNotification({
        patientName: inquiry.patient_name,
        patientEmail: inquiry.patient_email,
        clinicianName: clin?.full_name ?? "Your therapist",
        replySnippet: replyBody.trim(),
      });
    } catch (emailErr) {
      console.error("reply notification email failed", emailErr);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("POST /api/inquiries/[id]/reply error", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
