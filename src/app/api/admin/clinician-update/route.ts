import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { applyVerificationStatusChange, isIncomplete } from "@/lib/clinician-status";

const VALID_STATUSES = ["pending", "verified", "rejected", "paused"] as const;

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const verification_status = formData.get("verification_status") as string;
  const subscription_tier = formData.get("subscription_tier") as string;

  if (!id || !VALID_STATUSES.includes(verification_status as (typeof VALID_STATUSES)[number])) {
    return NextResponse.redirect(new URL("/admin/clinicians", req.url));
  }

  const { data: current } = await sb
    .from("clinicians")
    .select("verification_status, subscription_tier, bio, specialties, countries_served, serve_global")
    .eq("id", id)
    .single();

  if (!current) {
    return NextResponse.redirect(new URL("/admin/clinicians", req.url));
  }

  // Don't let an incomplete profile get promoted to a paid tier either — it would
  // stay featured the moment it's later approved via a different path.
  const tierChanging = subscription_tier !== current.subscription_tier;
  if (tierChanging && subscription_tier !== "free" && isIncomplete(current)) {
    const url = new URL(`/admin/clinicians/${id}`, req.url);
    url.searchParams.set("error", "incomplete_profile");
    return NextResponse.redirect(url);
  }

  const statusChanging = verification_status !== current.verification_status;
  if (statusChanging) {
    const result = await applyVerificationStatusChange({
      id,
      newStatus: verification_status as "pending" | "verified" | "rejected" | "paused",
      reason: null,
      adminEmail,
    });
    if (!result.ok && result.error === "incomplete_profile") {
      const url = new URL(`/admin/clinicians/${id}`, req.url);
      url.searchParams.set("error", "incomplete_profile");
      return NextResponse.redirect(url);
    }
  }

  if (tierChanging) {
    await sb.from("clinicians").update({ subscription_tier }).eq("id", id);
    await sb.from("audit_log").insert({
      admin_email: adminEmail,
      action: "clinician_tier_updated",
      target_id: id,
      payload: { subscription_tier },
    });
  }

  return NextResponse.redirect(new URL(`/admin/clinicians/${id}`, req.url));
}
