import { getAdminSupabase } from "@/lib/admin-auth";

export type MonthKey = string; // YYYY-MM

export type ClinicianMonthRow = {
  clinicianId: string;
  name: string;
  slug: string | null;
  months: Record<MonthKey, number>;
  total: number;
  /** Current calendar month vs previous calendar month (null if previous was 0). */
  momPct: number | null;
};

function monthKey(d: Date): MonthKey {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function labelMonth(key: MonthKey): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-GB", {
    month: "short",
    year: "2-digit",
    timeZone: "UTC",
  });
}

/** Last `count` calendar months ending with the current UTC month (oldest → newest). */
export function lastMonthKeys(count: number, now = new Date()): MonthKey[] {
  const keys: MonthKey[] = [];
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() - i, 1));
    keys.push(monthKey(d));
  }
  return keys;
}

export function monthLabels(keys: MonthKey[]): string[] {
  return keys.map(labelMonth);
}

/**
 * Enquiry counts per clinician for the last N months (default 6).
 * Sorted by most recent month desc, then total desc.
 */
export async function getClinicianEnquiryByMonth(monthCount = 6): Promise<{
  months: MonthKey[];
  monthLabels: string[];
  rows: ClinicianMonthRow[];
  platformByMonth: Record<MonthKey, number>;
}> {
  const months = lastMonthKeys(monthCount);
  const start = `${months[0]}-01T00:00:00.000Z`;
  const empty = {
    months,
    monthLabels: monthLabels(months),
    rows: [] as ClinicianMonthRow[],
    platformByMonth: Object.fromEntries(months.map((m) => [m, 0])) as Record<MonthKey, number>,
  };

  try {
    const sb = getAdminSupabase();
    const { data: inquiries, error } = await sb
      .from("inquiries")
      .select("clinician_id, created_at")
      .gte("created_at", start)
      .not("clinician_id", "is", null);

    if (error || !inquiries?.length) return empty;

    const counts = new Map<string, Record<MonthKey, number>>();
    const platformByMonth: Record<MonthKey, number> = Object.fromEntries(months.map((m) => [m, 0]));

    for (const row of inquiries) {
      const id = row.clinician_id as string;
      const key = monthKey(new Date(row.created_at as string));
      if (!months.includes(key)) continue;
      if (!counts.has(id)) {
        counts.set(id, Object.fromEntries(months.map((m) => [m, 0])));
      }
      counts.get(id)![key] += 1;
      platformByMonth[key] += 1;
    }

    const ids = [...counts.keys()];
    const { data: clinicians } = await sb
      .from("clinicians")
      .select("id, full_name, slug")
      .in("id", ids);

    const nameById = new Map(
      (clinicians ?? []).map((c) => [
        c.id as string,
        { name: (c.full_name as string | null) || "Unknown", slug: (c.slug as string | null) ?? null },
      ]),
    );

    const current = months[months.length - 1];
    const previous = months[months.length - 2];

    const rows: ClinicianMonthRow[] = ids.map((clinicianId) => {
      const monthCounts = counts.get(clinicianId)!;
      const total = months.reduce((sum, m) => sum + (monthCounts[m] || 0), 0);
      const cur = monthCounts[current] || 0;
      const prev = previous ? monthCounts[previous] || 0 : 0;
      let momPct: number | null = null;
      if (previous != null && prev > 0) {
        momPct = Math.round(((cur - prev) / prev) * 100);
      } else if (previous != null && prev === 0 && cur === 0) {
        momPct = 0;
      }
      // prev === 0 && cur > 0 → null (UI shows "new")
      const meta = nameById.get(clinicianId) ?? { name: "Unknown", slug: null };
      return {
        clinicianId,
        name: meta.name,
        slug: meta.slug,
        months: monthCounts,
        total,
        momPct,
      };
    });

    rows.sort((a, b) => {
      const diff = (b.months[current] || 0) - (a.months[current] || 0);
      if (diff !== 0) return diff;
      return b.total - a.total;
    });

    return { months, monthLabels: monthLabels(months), rows, platformByMonth };
  } catch {
    return empty;
  }
}
