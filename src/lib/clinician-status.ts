import { getAdminSupabase } from "@/lib/admin-auth";
import { sendEmail, sendRejectionEmail, sendPauseNotice } from "@/lib/email";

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
 * Guards against publishing an incomplete profile, clears the reason field that
 * no longer applies, writes an audit log, and always emails the clinician —
 * used by both the reason-based verify/pause/reject forms and the raw status dropdown
 * so no path can silently change status without notifying anyone.
 */
export async function applyVerificationStatusChange({
  id,
  newStatus,
  reason,
  adminEmail,
}: {
  id: string;
  newStatus: "pending" | "verified" | "rejected" | "paused";
  reason: string | null;
  adminEmail: string;
}): Promise<StatusChangeResult> {
  const sb = getAdminSupabase();

  const { data: clinician } = await sb
    .from("clinicians")
    .select("full_name, email, slug, bio, specialties, countries_served, serve_global, photo_url")
    .eq("id", id)
    .single();

  if (!clinician) return { ok: false, error: "not_found" };

  if (newStatus === "verified" && isIncomplete(clinician)) {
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

  await sb.from("audit_log").insert({
    admin_email: adminEmail,
    action: `clinician_${newStatus}`,
    target_id: id,
    payload: { newStatus, reason },
  });

  if (clinician.email) {
    try {
      if (newStatus === "verified") {
        await sendEmail({
          to: clinician.email,
          subject: "Your AsianTherapist profile is now verified ✓",
          html: `<p>Hi ${clinician.full_name ?? "there"},</p>
<p>Great news — your license has been verified and your profile is now <strong>live</strong> on AsianTherapist. Patients can now find and contact you.</p>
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
