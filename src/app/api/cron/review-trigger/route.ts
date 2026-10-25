// Called daily at 9am by Vercel cron (see vercel.json)

import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { sendReviewRequest, sendClinicianNudge } from "@/lib/email";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getAdminSupabase();

  // Find inquiries eligible for review request:
  // status='replied' OR (status='viewed' AND viewed_at < 3 days ago)
  // AND review_requested_at IS NULL
  // AND created_at > 90 days ago
  const { data: eligible, error: eligibleErr } = await sb
    .from("inquiries")
    .select("id, patient_name, patient_email, clinician_id, status, viewed_at")
    .is("review_requested_at", null)
    .gt("created_at", new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
    .or("status.eq.replied,and(status.eq.viewed,viewed_at.lt." + new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() + ")");

  if (eligibleErr) {
    console.error("review-trigger: error fetching eligible inquiries", eligibleErr);
    return NextResponse.json({ error: eligibleErr.message }, { status: 500 });
  }

  let triggered = 0;
  // Pre-fetch clinician names for emails
  const clinicianIds = [...new Set((eligible ?? []).map((i) => i.clinician_id))];
  const { data: clinicians } = clinicianIds.length
    ? await sb.from("clinicians").select("id, full_name, email").in("id", clinicianIds)
    : { data: [] };
  const clinicianMap = Object.fromEntries((clinicians ?? []).map((c) => [c.id, c]));

  for (const inquiry of eligible ?? []) {
    // Insert a pending review row
    const { error: insertErr } = await sb.from("reviews").insert({
      inquiry_id: inquiry.id,
      clinician_id: inquiry.clinician_id,
      patient_name: inquiry.patient_name,
      rating: 0,
      body: null,
      status: "pending",
    });

    if (insertErr) {
      console.error("review-trigger: failed to insert review for inquiry", inquiry.id, insertErr);
      continue;
    }

    // Mark the inquiry as review-requested
    await sb
      .from("inquiries")
      .update({ review_requested_at: new Date().toISOString() })
      .eq("id", inquiry.id);

    // Send review request email to patient
    try {
      const clin = clinicianMap[inquiry.clinician_id];
      await sendReviewRequest({
        patientName: inquiry.patient_name,
        patientEmail: inquiry.patient_email,
        clinicianName: clin?.full_name ?? "your therapist",
        inquiryId: inquiry.id,
      });
    } catch (emailErr) {
      console.error("review-trigger: review email failed for inquiry", inquiry.id, emailErr);
    }

    triggered++;
  }

  // Unresponded inquiries: status=new, 7+ days old, nudge at most once per 7 days per inquiry
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  let unresponded: {
    id: string;
    patient_name: string;
    patient_email: string;
    clinician_id: string;
    created_at: string;
    topic: string | null;
    clinician_nudge_sent_at?: string | null;
  }[] | null = null;

  const withNudge = await sb
    .from("inquiries")
    .select("id, patient_name, patient_email, clinician_id, created_at, topic, clinician_nudge_sent_at")
    .eq("status", "new")
    .lt("created_at", sevenDaysAgo)
    .or(`clinician_nudge_sent_at.is.null,clinician_nudge_sent_at.lt.${sevenDaysAgo}`);

  if (withNudge.error?.message?.includes("clinician_nudge_sent_at")) {
    const legacy = await sb
      .from("inquiries")
      .select("id, patient_name, patient_email, clinician_id, created_at, topic")
      .eq("status", "new")
      .lt("created_at", sevenDaysAgo);
    unresponded = legacy.data;
    console.warn("review-trigger: run migration 20261016120000_inquiry_clinician_nudge_sent for nudge dedupe");
  } else {
    if (withNudge.error) console.error("review-trigger: unresponded fetch", withNudge.error);
    unresponded = withNudge.data;
  }

  const nudgeClinicianIds = [...new Set((unresponded ?? []).map((i) => i.clinician_id))];
  const { data: nudgeClinicians } = nudgeClinicianIds.length
    ? await sb.from("clinicians").select("id, full_name, email").in("id", nudgeClinicianIds)
    : { data: [] };
  const nudgeMap = Object.fromEntries((nudgeClinicians ?? []).map((c) => [c.id, c]));

  let nudged = 0;
  for (const inq of unresponded ?? []) {
    const clin = nudgeMap[inq.clinician_id];
    if (!clin?.email) continue;
    try {
      await sendClinicianNudge({
        clinicianName: clin.full_name ?? "there",
        clinicianEmail: clin.email,
        patientName: inq.patient_name,
        topic: inq.topic ?? null,
        inquiryDate: inq.created_at,
      });
      await sb
        .from("inquiries")
        .update({ clinician_nudge_sent_at: new Date().toISOString() })
        .eq("id", inq.id);
      nudged++;
    } catch (emailErr) {
      console.error("review-trigger: clinician nudge failed for inquiry", inq.id, emailErr);
    }
  }

  return NextResponse.json({
    triggered,
    unresponded: (unresponded ?? []).length,
    nudged,
  });
}
