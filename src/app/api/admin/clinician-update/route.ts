import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const verification_status = formData.get("verification_status") as string;
  const subscription_tier = formData.get("subscription_tier") as string;

  if (!id) return NextResponse.redirect(new URL("/admin/clinicians", req.url));

  await sb.from("clinicians").update({ verification_status, subscription_tier }).eq("id", id);

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "clinician_updated",
    target_id: id,
    payload: { verification_status, subscription_tier },
  });

  return NextResponse.redirect(new URL(`/admin/clinicians/${id}`, req.url));
}
