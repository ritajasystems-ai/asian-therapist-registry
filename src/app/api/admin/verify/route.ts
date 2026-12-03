import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { applyVerificationStatusChange, markAdminPreapproved } from "@/lib/clinician-status";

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
  const allowIncomplete = formData.get("allow_incomplete") === "1" || formData.get("allow_incomplete") === "on";
  const publishWhenComplete = formData.get("publish_when_complete") === "1" || formData.get("publish_when_complete") === "on";

  if (!id) {
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  // Credentials OK, but wait for missing photo/bio/etc. before going public.
  if (action === "preapprove" || (action === "approve" && publishWhenComplete && !allowIncomplete)) {
    await markAdminPreapproved({ id, adminEmail });
    const url = new URL(redirectTo, req.url);
    url.searchParams.set("ok", "preapproved");
    return NextResponse.redirect(url);
  }

  if (!(action in STATUS_BY_ACTION)) {
    return NextResponse.redirect(new URL(redirectTo, req.url));
  }

  const result = await applyVerificationStatusChange({
    id,
    newStatus: STATUS_BY_ACTION[action],
    reason,
    adminEmail,
    allowIncomplete: action === "approve" ? allowIncomplete : false,
  });

  if (!result.ok && result.error === "incomplete_profile") {
    const url = new URL(redirectTo, req.url);
    url.searchParams.set("error", "incomplete_profile");
    return NextResponse.redirect(url);
  }

  return NextResponse.redirect(new URL(redirectTo, req.url));
}
