import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const action = formData.get("action") as string;

  if (!id || !["approve", "reject"].includes(action)) {
    return NextResponse.redirect(new URL("/admin/reviews", req.url));
  }

  const newStatus = action === "approve" ? "published" : "rejected";

  const { data: review } = await sb
    .from("reviews")
    .select("clinician_id")
    .eq("id", id)
    .single();

  await sb.from("reviews").update({
    status: newStatus,
    moderated_at: new Date().toISOString(),
  }).eq("id", id);

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: `review_${newStatus}`,
    target_id: id,
    payload: { action },
  });

  // On approve: recompute aggregate rating for this clinician
  if (action === "approve" && review?.clinician_id) {
    const { data: publishedReviews } = await sb
      .from("reviews")
      .select("rating")
      .eq("clinician_id", review.clinician_id)
      .eq("status", "published");

    if (publishedReviews && publishedReviews.length > 0) {
      const avg = publishedReviews.reduce((sum, r) => sum + (r.rating ?? 0), 0) / publishedReviews.length;
      const count = publishedReviews.length;

      await sb
        .from("clinicians")
        .update({ rating: Math.round(avg * 10) / 10, review_count: count })
        .eq("id", review.clinician_id);
    }
  }

  return NextResponse.redirect(new URL("/admin/reviews", req.url));
}
