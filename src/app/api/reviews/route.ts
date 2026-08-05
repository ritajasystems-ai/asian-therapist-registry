import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  let body: { inquiry_id?: string; clinician_id?: string; rating?: number; body?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { inquiry_id, clinician_id, rating, body: reviewBody } = body;

  if (!inquiry_id) {
    return NextResponse.json({ error: "inquiry_id is required" }, { status: 400 });
  }
  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "rating must be between 1 and 5" }, { status: 400 });
  }

  const sb = getAdminSupabase();

  // Verify inquiry exists and has review_requested_at set
  const { data: inquiry, error: inquiryErr } = await sb
    .from("inquiries")
    .select("id, patient_name, clinician_id, review_requested_at")
    .eq("id", inquiry_id)
    .single();

  if (inquiryErr || !inquiry) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }
  if (!inquiry.review_requested_at) {
    return NextResponse.json({ error: "Review not requested for this inquiry" }, { status: 403 });
  }

  // Check no existing non-rejected review
  const { data: existing } = await sb
    .from("reviews")
    .select("id")
    .eq("inquiry_id", inquiry_id)
    .neq("status", "rejected")
    .limit(1);

  if (existing && existing.length > 0) {
    return NextResponse.json({ error: "Review already submitted for this inquiry" }, { status: 409 });
  }

  const resolvedClinicianId = clinician_id ?? inquiry.clinician_id;

  const { error: insertErr } = await sb.from("reviews").insert({
    inquiry_id,
    clinician_id: resolvedClinicianId,
    patient_name: inquiry.patient_name,
    rating,
    body: reviewBody ?? null,
    status: "pending",
  });

  if (insertErr) {
    console.error("reviews POST: insert error", insertErr);
    return NextResponse.json({ error: "Failed to save review" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
