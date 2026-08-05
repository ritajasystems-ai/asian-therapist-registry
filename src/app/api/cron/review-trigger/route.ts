// IMPORTANT: Add CRON_SECRET to Vercel environment variables
// This route is called daily at 9am by Vercel cron (see vercel.json)

import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";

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
    .select("id, patient_name, clinician_id, status, viewed_at")
    .is("review_requested_at", null)
    .gt("created_at", new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString())
    .or("status.eq.replied,and(status.eq.viewed,viewed_at.lt." + new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() + ")");

  if (eligibleErr) {
    console.error("review-trigger: error fetching eligible inquiries", eligibleErr);
    return NextResponse.json({ error: eligibleErr.message }, { status: 500 });
  }

  let triggered = 0;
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

    triggered++;
  }

  // Find unresponded inquiries: status='new' AND older than 7 days
  const { data: unresponded } = await sb
    .from("inquiries")
    .select("id, patient_name, clinician_id, created_at")
    .eq("status", "new")
    .lt("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

  for (const inq of unresponded ?? []) {
    console.warn(
      `[review-trigger] Unresponded inquiry: id=${inq.id} patient=${inq.patient_name} clinician=${inq.clinician_id} created=${inq.created_at}`
    );
  }

  return NextResponse.json({
    triggered,
    unresponded: (unresponded ?? []).length,
  });
}
