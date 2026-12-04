import type { getAdminSupabase } from "@/lib/admin-auth";

/**
 * Emails of accounts that were created as clinicians but never finished the listing
 * (a clinician profile exists with no clinicians row). Used by the admin email segment
 * "unfinished_clinician_applicants" (send-email route) and its count on the Email page.
 */
export async function getUnfinishedClinicianApplicants(sb: ReturnType<typeof getAdminSupabase>): Promise<string[]> {
  const { data: profiles } = await sb
    .from("profiles")
    .select("email")
    .eq("account_type", "clinician")
    .not("email", "is", null);
  const { data: listed } = await sb.from("clinicians").select("email");
  const haveListing = new Set((listed ?? []).map((r) => String(r.email ?? "").toLowerCase()));
  return (profiles ?? [])
    .map((r) => String(r.email ?? ""))
    .filter((e) => e && !haveListing.has(e.toLowerCase()));
}
