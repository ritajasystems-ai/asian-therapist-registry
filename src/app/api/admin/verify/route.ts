import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { applyVerificationStatusChange } from "@/lib/clinician-status";

const STATUS_BY_ACTION: Record<string, "verified" | "rejected" | "paused"> = {
  approve: "verified",
  reject: "rejected",
  pause: "paused",
};

export async function POST(req: NextRequest) {
  const adminEmail = await requireAdmin();

  const formData = await req.formData();
  const id = formData.get("id") as string;
  const action = formData.get("action") as string;
  const reason = (formData.get("reason") as string | null)?.trim() || null;
  const redirectTo = (formData.get("redirect_to") as string | null) || "/admin/verification";

  if (!id || !(action in STATUS_BY_ACTION)) {
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  const result = await applyVerificationStatusChange({
    id,
    newStatus: STATUS_BY_ACTION[action],
    reason,
    adminEmail,
  });

  if (!result.ok && result.error === "incomplete_profile") {
    const url = new URL(redirectTo, req.url);
    url.searchParams.set("error", "incomplete_profile");
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL(redirectTo, req.url));
}
