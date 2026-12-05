import { getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail, sendRejectionEmail, sendPauseNotice } from "@/lib/email";
import { notifyRitajaIfLinked } from "@/lib/ritaja-link/client";

export type ProfileCompletenessFields = {
  bio: string | null;
  specialties: string[] | null;
  countries_served: string[] | null;
  serve_global: boolean | null;
  photo_url: string | null;
};

/** Machine-readable gap keys for admin UI and guards. */
export function getProfileGaps(c: ProfileCompletenessFields): ("bio" | "specialties" | "country" | "photo")[] {
  const gaps: ("bio" | "specialties" | "country" | "photo")[] = [];
  if (!c.bio?.trim()) gaps.push("bio");
  if (!c.specialties?.length) gaps.push("specialties");
  if (!c.serve_global && !c.countries_served?.length) gaps.push("country");
  if (!c.photo_url?.trim()) gaps.push("photo");
  return gaps;
}

export function profileGapLabels(gaps: ReturnType<typeof getProfileGaps>): string {
  const labels: Record<(typeof gaps)[number], string> = {
    bio: "bio",
    specialties: "specialties",
    country: "country/region",
    photo: "professional photo",
  };
  return gaps.map((g) => labels[g]).join(", ");
}

export function isIncomplete(c: ProfileCompletenessFields) {
  return getProfileGaps(c).length > 0;
}

type StatusChangeResult =
  | { ok: true }
  | { ok: false; error: "not_found" | "incomplete_profile" };

/**
 * Single entry point for changing a clinician's verification_status.
 * Guards against publishing an incomplete profile unless allowIncomplete is set
 * (admin override). Always emails the clinician on verified/rejected/paused.
 */
export async function applyVerificationStatusChange({
  id,
  newStatus,
  reason,
  adminEmail,
  allowIncomplete = false,
}: {
  id: string;
  newStatus: "pending" | "verified" | "rejected" | "paused";
  reason: string | null;
  adminEmail: string;
  /** Admin override: approve/publish even when bio/photo/etc. are still missing. */
  allowIncomplete?: boolean;
}): Promise<StatusChangeResult> {
  const sb = getAdminSupabase();

  const { data: clinician } = await sb
    .from("clinicians")
    .select("full_name, email, slug, bio, specialties, countries_served, serve_global, photo_url")
    .eq("id", id)
    .single();

  if (!clinician) return { ok: false, error: "not_found" };

  const incomplete = isIncomplete(clinician);
  if (newStatus === "verified" && incomplete && !allowIncomplete) {
    return { ok: false, error: "incomplete_profile" };
  }

  const update: Record<string, unknown> = {
    verification_status: newStatus,
    rejection_reason: newStatus === "rejected" ? reason : null,
    pause_reason: newStatus === "paused" ? reason : null,
  };
  // accepting_patients is self-reported and has no meaning once a profile is hidden
  // from the public site — force it off so admin views don't show "Accepting: Yes"
  // for a rejected/paused clinician.
  if (newStatus === "rejected" || newStatus === "paused") {
    update.accepting_patients = false;
  }

  await sb.from("clinicians").update(update).eq("id", id);

  // Any admin status decision resolves an outstanding "details requested"
  // flag. Separate update so a missing column never breaks verification.
  try {
    await sb.from("clinicians").update({ details_requested_at: null }).eq("id", id);
  } catch { /* pre-migration — skip */ }

  // Incomplete admin approve: remember pre-approval so if they were left pending
  // via the "publish when complete" path, completion can auto-verify. When force-
  // verified incomplete, also stamp preapproval for audit clarity.
  if (newStatus === "verified") {
    try {
      await sb
        .from("clinicians")
        .update({ admin_preapproved_at: incomplete ? new Date().toISOString() : null })
        .eq("id", id);
    } catch { /* pre-migration — skip */ }
  } else if (newStatus === "rejected" || newStatus === "paused") {
    try {
      await sb.from("clinicians").update({ admin_preapproved_at: null }).eq("id", id);
    } catch { /* pre-migration — skip */ }
  }

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: `clinician_${newStatus}`,
    target_id: id,
    payload: { newStatus, reason, allowIncomplete: allowIncomplete || undefined, incomplete },
  });

  // Tell Ritaja (only if this clinician is linked); a failure never affects the status change.
  await notifyRitajaIfLinked(
    id,
    newStatus === "verified" ? ["clinician_unpaused", "accepting_changed"] : ["clinician_paused"],
  );

  if (clinician.email) {
    try {
      if (newStatus === "verified") {
        await sendEmail({
          to: clinician.email,
          subject: "Your AsianTherapist profile is now verified ✓",
          html: `<p>Hi ${clinician.full_name ?? "there"},</p>
<p>Great news — your license has been verified and your profile is now <strong>live</strong> on AsianTherapist. Patients can now find and contact you.</p>
${incomplete ? "<p><strong>Please add your remaining profile details</strong> (for example a professional photo) as soon as you can — this helps patients trust and choose you.</p>" : ""}
<p><a href="https://asiantherapist.app/therapists/${clinician.slug}" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">View my profile</a></p>
<p>You can manage your inquiries, update your profile, and track reviews from your <a href="https://asiantherapist.app/dashboard/clinician">dashboard</a>.</p>
<p>Thank you for joining AsianTherapist — we&rsquo;re glad to have you.</p>
<p>— The AsianTherapist Team</p>`,
        });
      } else if (newStatus === "rejected") {
        await sendRejectionEmail({
          clinicianName: clinician.full_name ?? "there",
          clinicianEmail: clinician.email,
          reason,
        });
      } else if (newStatus === "paused") {
        await sendPauseNotice({
          clinicianName: clinician.full_name ?? "there",
          clinicianEmail: clinician.email,
          reason,
        });
      }
      // "pending" has no dedicated notice — reverting to pending isn't a rejection/pause action.
    } catch (emailErr) {
      console.error("Failed to send verification status email:", emailErr);
      // Non-fatal — status already updated
    }
  }

  return { ok: true };
}

/**
 * Mark credentials as admin-approved while leaving status pending.
 * When the clinician later completes required fields, publishImmediatelyIfReady
 * will verify them automatically.
 */
export async function markAdminPreapproved({
  id,
  adminEmail,
}: {
  id: string;
  adminEmail: string;
}): Promise<{ ok: true } | { ok: false; error: "not_found" }> {
  const sb = getAdminSupabase();
  const { data: clinician } = await sb
    .from("clinicians")
    .select("id, verification_status")
    .eq("id", id)
    .single();
  if (!clinician) return { ok: false, error: "not_found" };

  try {
    await sb
      .from("clinicians")
      .update({ admin_preapproved_at: new Date().toISOString(), details_requested_at: null })
      .eq("id", id);
  } catch {
    await sb.from("clinicians").update({ details_requested_at: null }).eq("id", id);
  }

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: "clinician_preapproved",
    target_id: id,
    payload: { note: "Credentials approved; will publish automatically when profile is complete" },
  });

  return { ok: true };
}

/**
 * If the clinician is pending, pre-approved by admin, and now complete → verify instantly.
 * Returns whether a publish happened.
 */
export async function publishImmediatelyIfReady(clinicianId: string): Promise<boolean> {
  const sb = getAdminSupabase();
  const { data: c } = await sb
    .from("clinicians")
    .select("id, verification_status, bio, specialties, countries_served, serve_global, photo_url, admin_preapproved_at, deleted_at")
    .eq("id", clinicianId)
    .single();

  if (!c || c.deleted_at) return false;
  if (c.verification_status !== "pending") return false;
  if (!(c as { admin_preapproved_at?: string | null }).admin_preapproved_at) return false;
  if (isIncomplete(c)) return false;

  const result = await applyVerificationStatusChange({
    id: clinicianId,
    newStatus: "verified",
    reason: null,
    adminEmail: "system:auto-publish",
    allowIncomplete: false,
  });
  return result.ok;
}
