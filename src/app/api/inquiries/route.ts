import { getAdminSupabase } from "@/lib/admin-auth";
import { sendInquiryConfirmation, sendNewInquiryNotification } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { isTurnstileEnabled, verifyTurnstile } from "@/lib/turnstile";
import { NextRequest, NextResponse } from "next/server";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    // Tighter IP limit (3/hour) plus a short burst cap (2 / 10 minutes) per instance.
    const rlHour = checkRateLimit(`inquiry:${ip}`, 3);
    const rlBurst = checkRateLimit(`inquiry:burst:${ip}`, 2, 10 * 60 * 1000);
    if (!rlHour.allowed || !rlBurst.allowed) {
      return NextResponse.json({ error: "Too many enquiries from this connection. Please try again later." }, { status: 429 });
    }

    const body = await req.json();
    const { clinician_id, patient_name, patient_email, patient_phone, topic, message, session_format, turnstileToken } = body;

    if (await isTurnstileEnabled()) {
      if (!turnstileToken) {
        return NextResponse.json({ error: "Bot check required. Please complete the challenge." }, { status: 400 });
      }
      const valid = await verifyTurnstile(String(turnstileToken), ip);
      if (!valid) {
        return NextResponse.json({ error: "Bot check failed. Please try again." }, { status: 400 });
      }
    }

    // Validate required fields — no half-filled inquiries
    if (!clinician_id || !patient_name || !patient_email || !patient_phone || !message) {
      return NextResponse.json({ error: "Missing required fields — name, email, phone and message are all required." }, { status: 400 });
    }

    const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRe.test(String(clinician_id))) {
      return NextResponse.json({ error: "Invalid clinician." }, { status: 400 });
    }

    // Validate email format
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(patient_email)) {
      return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
    }

    // Per-email limit reduces multi-IP spam to the same inbox (still per instance).
    const senderEmail = String(patient_email).trim().toLowerCase();
    const rlEmail = checkRateLimit(`inquiry:email:${senderEmail}`, 3);
    if (!rlEmail.allowed) {
      return NextResponse.json({ error: "Too many enquiries from this email. Please try again later." }, { status: 429 });
    }

    // Sender blocklist: set ENQUIRY_BLOCKLIST in Vercel, comma-separated full emails or domains
    // (e.g. "spammer@example.com,example.net"). Changing it needs a redeploy.
    const blocked = (process.env.ENQUIRY_BLOCKLIST ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (blocked.some((b) => senderEmail === b || senderEmail.endsWith(`@${b}`))) {
      return NextResponse.json({ error: "This enquiry could not be sent." }, { status: 403 });
    }
    if (String(patient_phone).replace(/\D/g, "").length < 7) {
      return NextResponse.json({ error: "Invalid phone number." }, { status: 400 });
    }
    if (String(message).trim().length < 20) {
      return NextResponse.json({ error: "Please write at least a short message (20+ characters)." }, { status: 400 });
    }

    const supabase = getAdminSupabase();

    // Insert inquiry (retry without patient_phone if the column
    // migration has not been applied yet — never lose a lead)
    const baseRow = {
      clinician_id,
      patient_name,
      patient_email,
      topic: topic || null,
      message,
      session_format: session_format || "Online video",
      status: "new",
    };
    let { data: inquiry, error: inqErr } = await supabase
      .from("inquiries")
      .insert({ ...baseRow, patient_phone })
      .select("id")
      .single();
    if (inqErr) {
      ({ data: inquiry, error: inqErr } = await supabase
        .from("inquiries")
        .insert(baseRow)
        .select("id")
        .single());
    }

    if (inqErr || !inquiry) {
      console.error("inquiry insert error", inqErr);
      return NextResponse.json({ error: "Failed to save inquiry." }, { status: 500 });
    }

    // Insert initial message
    const { error: msgErr } = await supabase
      .from("inquiry_messages")
      .insert({
        inquiry_id: inquiry.id,
        sender: "patient",
        body: message,
      });

    if (msgErr) {
      console.error("inquiry_messages insert error", msgErr);
      // Non-fatal — inquiry already created
    }

    // Fetch clinician details for the notification emails
    const { data: clinician } = await supabase
      .from("clinicians")
      .select("full_name, email, contact_email")
      .eq("id", clinician_id)
      .single();

    // Notify the clinician of the new inquiry — non-fatal if it fails
    const clinicianEmail = clinician?.contact_email || clinician?.email;
    if (clinicianEmail) {
      try {
        await sendNewInquiryNotification({
          clinicianName: clinician?.full_name ?? "there",
          clinicianEmail,
          patientName: escapeHtml(patient_name),
          patientEmail: escapeHtml(patient_email),
          patientPhone: escapeHtml(String(patient_phone)),
          topic: topic ? escapeHtml(topic) : null,
          messageSnippet: escapeHtml(String(message).slice(0, 400)),
        });
      } catch (emailErr) {
        console.error("new inquiry clinician notification failed", emailErr);
      }
    }

    // Send confirmation to patient — non-fatal if it fails
    try {
      await sendInquiryConfirmation({
        patientName: patient_name,
        patientEmail: patient_email,
        clinicianName: clinician?.full_name ?? "the therapist",
      });
    } catch (emailErr) {
      console.error("inquiry confirmation email failed", emailErr);
    }

    return NextResponse.json({ success: true, id: inquiry.id });
  } catch (err) {
    console.error("POST /api/inquiries error", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
