import { getAdminSupabase } from "@/lib/admin-auth";
import type { InquiryStats } from "@/lib/inquiry-stats-shared";

export type { InquiryStats } from "@/lib/inquiry-stats-shared";
export { formatResponseTime } from "@/lib/inquiry-stats-shared";

// Platform-level engagement metrics for one clinician, computed from
// the inquiries table (replied_at is set when the clinician first replies).
export async function getClinicianInquiryStats(clinicianId: string): Promise<InquiryStats> {
  const empty: InquiryStats = { received: 0, responded: 0, notResponded: 0, responseRate: null, medianResponseHours: null };
  try {
    const sb = getAdminSupabase();
    const { data } = await sb
      .from("inquiries")
      .select("created_at, replied_at, status")
      .eq("clinician_id", clinicianId);
    const rows = data ?? [];
    return computeStatsFromRows(rows as { created_at: string; replied_at: string | null; status: string | null }[]);
  } catch {
    return empty;
  }
}

function computeStatsFromRows(
  rows: { created_at: string; replied_at: string | null; status: string | null }[],
): InquiryStats {
  const empty: InquiryStats = { received: 0, responded: 0, notResponded: 0, responseRate: null, medianResponseHours: null };
  if (rows.length === 0) return empty;

  const responded = rows.filter((r) => r.replied_at || r.status === "replied" || r.status === "closed");
  const hours = responded
    .filter((r) => r.replied_at && r.created_at)
    .map((r) => (new Date(r.replied_at as string).getTime() - new Date(r.created_at as string).getTime()) / 36e5)
    .filter((h) => h >= 0)
    .sort((a, b) => a - b);
  const median = hours.length > 0 ? hours[Math.floor(hours.length / 2)] : null;

  return {
    received: rows.length,
    responded: responded.length,
    notResponded: rows.length - responded.length,
    responseRate: Math.round((responded.length / rows.length) * 100),
    medianResponseHours: median === null ? null : Math.round(median * 10) / 10,
  };
}

/** Batch stats for search result cards (server-only). */
export async function getInquiryStatsBatch(clinicianIds: string[]): Promise<Record<string, InquiryStats>> {
  const out: Record<string, InquiryStats> = {};
  if (clinicianIds.length === 0) return out;
  try {
    const sb = getAdminSupabase();
    const { data } = await sb
      .from("inquiries")
      .select("clinician_id, created_at, replied_at, status")
      .in("clinician_id", clinicianIds);
    const byClinician = new Map<string, typeof data>();
    for (const id of clinicianIds) {
      out[id] = { received: 0, responded: 0, notResponded: 0, responseRate: null, medianResponseHours: null };
    }
    for (const row of data ?? []) {
      const id = row.clinician_id as string;
      if (!byClinician.has(id)) byClinician.set(id, []);
      byClinician.get(id)!.push(row);
    }
    for (const [id, rows] of byClinician) {
      out[id] = computeStatsFromRows(rows as { created_at: string; replied_at: string | null; status: string | null }[]);
    }
  } catch {
    /* leave defaults */
  }
  return out;
}
