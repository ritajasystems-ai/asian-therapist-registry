import { getAdminSupabase } from "@/lib/admin-auth";

export interface InquiryStats {
  received: number;
  responded: number;
  notResponded: number;
  responseRate: number | null; // 0-100, null when no inquiries yet
  medianResponseHours: number | null;
}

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
  } catch {
    return empty;
  }
}

export function formatResponseTime(hours: number): string {
  if (hours < 1) return "under an hour";
  if (hours < 24) return `~${Math.round(hours)} hour${Math.round(hours) === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `~${days} day${days === 1 ? "" : "s"}`;
}
