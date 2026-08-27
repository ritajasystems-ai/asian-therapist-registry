import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

// CSV export of the patient waitlist for recruitment planning.
export async function GET() {
  await requireAdmin();
  const sb = getAdminSupabase();
  const { data } = await sb
    .from("waitlist")
    .select("*")
    .order("created_at", { ascending: false });

  const rows = data ?? [];
  const cols = rows.length > 0 ? Object.keys(rows[0]) : ["email", "name", "country", "city", "created_at"];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc((r as Record<string, unknown>)[c])).join(","))].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="waitlist-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
