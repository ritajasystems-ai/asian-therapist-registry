import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

const VALID_SEGMENTS = ["all_clinicians", "verified_clinicians", "pending_clinicians", "all_patients"];

async function getRecipientCount(sb: ReturnType<typeof getAdminSupabase>, segment: string): Promise<number> {
  if (segment === "all_patients") {
    const { count } = await sb.from("patients").select("*", { count: "exact", head: true });
    return count ?? 0;
  }
  let query = sb.from("clinicians").select("*", { count: "exact", head: true }).is("deleted_at", null);
  if (segment === "verified_clinicians") query = query.eq("verification_status", "verified");
  if (segment === "pending_clinicians") query = query.eq("verification_status", "pending");
  const { count } = await query;
  return count ?? 0;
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

  const recipient_count = await getRecipientCount(sb, segment);

  // Log to audit_log — no actual SMTP sending
  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "email_sent",
    target_id: null,
    payload: { segment, subject, body: body.slice(0, 500), recipient_count },
  });

  // Optionally also log to email_log if it exists
  try {
    await sb.from("email_log").insert({
      sent_by: adminEmail,
      segment,
      subject,
      recipient_count,
    });
  } catch {
    // email_log table may not exist — silent fail
  }

  return NextResponse.redirect(new URL("/admin/email", req.url));
}
