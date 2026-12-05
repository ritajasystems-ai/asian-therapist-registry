import type { SupabaseClient } from "@supabase/supabase-js";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { getBooksOnlineIds } from "@/lib/ritaja-link/booking-view";

export interface OnlineClinician {
  id: string;
  slug: string;
  full_name: string;
  clinician_type: string | null;
  bio: string | null;
  languages: string[] | null;
  accepting_patients: boolean | null;
  /** True when the clinician's Book button is live (shown as a "Books online" badge). */
  books_online?: boolean;
}

/**
 * Verified clinicians who offer online sessions to clients in `countryName`:
 * either they serve every country (serve_global) or they list the country in
 * countries_served. Used to give location pages with no local listing a real
 * option instead of a dead end. Clinicians already shown as local listings are
 * excluded by id. Never throws: on any database error it returns [].
 */
export async function getOnlineClinicians(
  sb: SupabaseClient,
  countryName: string,
  excludeIds: string[] = [],
  limit = 12,
): Promise<OnlineClinician[]> {
  try {
    const served = JSON.stringify(countryName); // quotes names with spaces, e.g. "Sri Lanka"
    const { data, error } = await sb
      .from("clinicians")
      .select("id, slug, full_name, clinician_type, bio, languages, accepting_patients, subscription_tier")
      .eq("verification_status", "verified")
      .is("deleted_at", null)
      .not("slug", "is", null)
      .contains("session_formats", ["online"])
      .or(`serve_global.eq.true,countries_served.cs.{${served}}`)
      .order("subscription_tier", { ascending: false })
      .limit(limit + excludeIds.length);
    if (error || !data) return [];
    const skip = new Set(excludeIds);
    const rows: OnlineClinician[] = data.filter((c) => !skip.has(c.id)).slice(0, limit);
    const admin = tryGetAdminSupabase();
    if (admin && rows.length > 0) {
      const booking = await getBooksOnlineIds(admin, rows.map((c) => c.id));
      for (const r of rows) if (booking.has(r.id)) r.books_online = true;
    }
    return rows;
  } catch {
    return [];
  }
}
