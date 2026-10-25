import { tryGetAdminSupabase } from "@/lib/admin-auth";

/** Free resource library: print/download/full worksheet — registered clinician only. */
export async function canAccessClinicianResources(email: string | undefined): Promise<boolean> {
  if (!email) return false;
  const admin = tryGetAdminSupabase();
  if (!admin) return false;

  const { data } = await admin
    .from("clinicians")
    .select("id, deleted_at")
    .eq("email", email)
    .maybeSingle();

  return Boolean(data?.id && !data.deleted_at);
}
