import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail } from "@/lib/email";
import { getUnfinishedClinicianApplicants } from "@/lib/unfinished-applicants";

export const maxDuration = 60;

const VALID_SEGMENTS = ["all_clinicians", "verified_clinicians", "pending_clinicians", "all_patients", "unfinished_clinician_applicants"];

// Hard cap per blast: Gmail SMTP is a transactional channel with daily
// limits (~500/day) shared with signup/verification emails. Large
// marketing sends should go through Brevo, not this route.
const MAX_RECIPIENTS = 200;

async function getRecipients(sb: ReturnType<typeof getAdminSupabase>, segment: string): Promise<string[]> {
  if (segment === "unfinished_clinician_applicants") return getUnfinishedClinicianApplicants(sb);
  if (segment === "all_patients") {
    const { data } = await sb.from("profiles").select("email").eq("account_type", "patient").not("email", "is", null);
    return (data ?? []).map((r) => r.email as string);
  }
  let query = sb.from("clinicians").select("email").is("deleted_at", null).not("email", "is", null);
  if (segment === "verified_clinicians") query = query.eq("verification_status", "verified");
  if (segment === "pending_clinicians") query = query.eq("verification_status", "pending");
  const { data } = await query;
  return (data ?? []).map((r) => r.email as string);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const segment = formData.get("segment") as string;
  const subject = formData.get("subject") as string;
  const body = formData.get("body") as string;

  if (!segment || !VALID_SEGMENTS.includes(segment) || !subject || !body) {
    return NextResponse.redirect(new URL("/admin/email", req.url));
  }

  const all = [...new Set(await getRecipients(sb, segment))];
  const recipients = all.slice(0, MAX_RECIPIENTS);
  const html = `<p style="white-space:pre-line">${escapeHtml(body)}</p><p>— The AsianTherapist Team</p>`;

  // Send in chunks of 10 concurrent to stay inside the function timeout
  let sent = 0;
  let failed = 0;
  for (let i = 0; i < recipients.length; i += 10) {
    const chunk = recipients.slice(i, i + 10);
    const results = await Promise.allSettled(chunk.map((to) => sendEmail({ to, subject, html })));
    for (const r of results) r.status === "fulfilled" ? sent++ : failed++;
  }

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "email_blast_sent",
    target_id: null,
    payload: { segment, subject, body: body.slice(0, 500), recipient_count: recipients.length, sent, failed, truncated: all.length > MAX_RECIPIENTS },
  });

  try {
    await sb.from("email_log").insert({
      sent_by: adminEmail,
      segment,
      subject,
      recipient_count: sent,
    });
  } catch {
    // email_log table may not exist — silent fail
  }

  return NextResponse.redirect(new URL("/admin/email", req.url));
}
