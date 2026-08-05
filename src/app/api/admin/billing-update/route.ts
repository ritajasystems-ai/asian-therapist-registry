import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const clinician_id = formData.get("clinician_id") as string;
  const tier = formData.get("tier") as string;

  if (!clinician_id || !["free", "professional", "featured"].includes(tier)) {
    return NextResponse.redirect(new URL("/admin/billing", req.url));
  }

  await sb.from("clinicians").update({ subscription_tier: tier }).eq("id", clinician_id);

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "tier_updated",
    target_id: clinician_id,
    payload: { tier },
  });

  return NextResponse.redirect(new URL("/admin/billing", req.url));
}
