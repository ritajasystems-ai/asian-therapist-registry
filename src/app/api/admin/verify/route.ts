import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const action = formData.get("action") as string;

  if (!id || !["approve", "reject"].includes(action)) {
    return NextResponse.redirect(new URL("/admin/verification", req.url));
  }

  const newStatus = action === "approve" ? "verified" : "rejected";

  await sb.from("clinicians").update({ verification_status: newStatus }).eq("id", id);

  // Audit log
  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: `clinician_${newStatus}`,
    target_id: id,
    payload: { action },
  });

  return NextResponse.redirect(new URL("/admin/verification", req.url));
}
