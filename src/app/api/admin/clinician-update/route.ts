import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { applyVerificationStatusChange, isIncomplete } from "@/lib/clinician-status";

const VALID_STATUSES = ["pending", "verified", "rejected", "paused"] as const;
const TIER_PRICE_NPR: Record<string, number> = { free: 0, professional: 999, featured: 2499 };

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const verification_status = formData.get("verification_status") as string;
  const subscription_tier = formData.get("subscription_tier") as string;
  const allowIncomplete = formData.get("allow_incomplete") === "1" || formData.get("allow_incomplete") === "on";

  if (!id || !VALID_STATUSES.includes(verification_status as (typeof VALID_STATUSES)[number])) {
    return NextResponse.redirect(new URL("/admin/clinicians", req.url));
  }

  const { data: current } = await sb
    .from("clinicians")
    .select("verification_status, subscription_tier, bio, specialties, countries_served, serve_global, photo_url")
    .eq("id", id)
    .single();

  if (!current) {
    return NextResponse.redirect(new URL("/admin/clinicians", req.url));
  }

  // Don't let an incomplete profile get promoted to a paid tier either — it would
  // stay featured the moment it's later approved via a different path.
  // Admin can still force-verify with allow_incomplete; paid tiers stay gated.
  const tierChanging = subscription_tier !== current.subscription_tier;
  if (tierChanging && subscription_tier !== "free" && isIncomplete(current) && !allowIncomplete) {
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
      allowIncomplete,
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
      payload: { from: current.subscription_tier, to: subscription_tier },
    });

    // Close out the previously active subscription row (if any) and open a new one,
    // so tier history is reconstructable going forward. Nothing before this point
    // was ever recorded — the subscriptions table was defined but never written to.
    await sb.from("subscriptions")
      .update({ active: false, ends_at: new Date().toISOString() })
      .eq("clinician_id", id)
      .eq("active", true);

    await sb.from("subscriptions").insert({
      clinician_id: id,
      tier: subscription_tier,
      currency: "NPR",
      amount: TIER_PRICE_NPR[subscription_tier] ?? null,
      active: true,
    });
  }

  return NextResponse.redirect(new URL(`/admin/clinicians/${id}`, req.url));
}
