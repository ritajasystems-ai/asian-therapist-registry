import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export const revalidate = 0;

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  th: { textAlign: "left" as const, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "10px 14px", borderBottom: "1px solid #2E4055" },
  td: { fontSize: 13, color: "#B9C6D4", padding: "10px 14px", borderBottom: "1px solid #243346" },
};

export default async function AdminWaitlistPage() {
  await requireAdmin();
  const sb = getAdminSupabase();

  const { data } = await sb
    .from("waitlist")
    .select("id, email, name, country, city, created_at")
    .order("created_at", { ascending: false })
    .limit(500);

  const rows = data ?? [];

  // Demand by country — this is the clinician-recruitment priority list
  const byCountry = new Map<string, number>();
  for (const r of rows) {
    const key = r.country || "Unknown";
    byCountry.set(key, (byCountry.get(key) ?? 0) + 1);
  }
  const countryCounts = [...byCountry.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <div style={S.topbar}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Patient Waitlist</div>
          <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>
            Patients waiting for a clinician in their country — your recruitment priority list.
          </div>
        </div>
        <a
          href="/api/admin/waitlist-export"
          style={{ fontSize: 12, padding: "7px 14px", borderRadius: 6, background: "#2E8B9A", color: "#fff", textDecoration: "none" }}
        >
          ⬇ Export CSV
        </a>
      </div>
      <div style={S.content}>
        {/* Demand by country */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: "#526070", width: "100%", marginBottom: 2, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>
            Demand by country ({rows.length} total signups)
          </div>
          {countryCounts.length === 0 && <div style={{ fontSize: 13, color: "#526070" }}>No waitlist signups yet.</div>}
          {countryCounts.map(([country, n]) => (
            <div key={country} style={{ background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 8, padding: "8px 14px", fontSize: 13, color: "#B9C6D4" }}>
              {country} <strong style={{ color: "#E8EDF3", marginLeft: 6 }}>{n}</strong>
            </div>
          ))}
        </div>

        <div style={{ background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={S.th}>Name</th>
                <th style={S.th}>Email</th>
                <th style={S.th}>Country</th>
                <th style={S.th}>City</th>
                <th style={S.th}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td style={{ ...S.td, textAlign: "center", padding: 30 }} colSpan={5}>Waitlist is empty.</td></tr>
              )}
              {rows.map((r) => (
                <tr key={r.id}>
                  <td style={S.td}>{r.name ?? "—"}</td>
                  <td style={S.td}>{r.email}</td>
                  <td style={S.td}>{r.country ?? "—"}</td>
                  <td style={S.td}>{r.city ?? "—"}</td>
                  <td style={S.td}>{new Date(r.created_at).toLocaleDateString("en-GB", { dateStyle: "medium" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
