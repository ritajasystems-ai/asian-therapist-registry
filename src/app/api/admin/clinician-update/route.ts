import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

const VALID_STATUSES = ["pending", "verified", "rejected", "paused"];

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const verification_status = formData.get("verification_status") as string;
  const subscription_tier = formData.get("subscription_tier") as string;

  if (!id || !VALID_STATUSES.includes(verification_status)) {
    return NextResponse.redirect(new URL("/admin/clinicians", req.url));
  }

  if (verification_status === "verified") {
    const { data: c } = await sb
      .from("clinicians")
      .select("bio, specialties, countries_served, serve_global")
      .eq("id", id)
      .single();
    const missingBio = !c?.bio || !c.bio.trim();
    const missingSpecs = !c?.specialties || c.specialties.length === 0;
    const missingCountry = !c?.serve_global && (!c?.countries_served || c.countries_served.length === 0);
    if (missingBio || missingSpecs || missingCountry) {
      const url = new URL(`/admin/clinicians/${id}`, req.url);
      url.searchParams.set("error", "incomplete_profile");
      return NextResponse.redirect(url);
    }
  }

  await sb.from("clinicians").update({ verification_status, subscription_tier }).eq("id", id);

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "clinician_updated",
    target_id: id,
    payload: { verification_status, subscription_tier },
  });

  return NextResponse.redirect(new URL(`/admin/clinicians/${id}`, req.url));
}
