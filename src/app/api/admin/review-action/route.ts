import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();
  const sb = getAdminSupabase();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const action = formData.get("action") as string;

  if (!id || !["restore", "remove"].includes(action)) {
    return NextResponse.redirect(new URL("/admin/reviews", req.url));
  }

  const newStatus = action === "restore" ? "published" : "removed";
  await sb.from("reviews").update({ status: newStatus }).eq("id", id);

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: `review_${newStatus}`,
    target_id: id,
    payload: { action },
  });

  return NextResponse.redirect(new URL("/admin/reviews", req.url));
}
