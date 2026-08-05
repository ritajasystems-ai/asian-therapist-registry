import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export const revalidate = 0;

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "12px 16px", textAlign: "left" as const, borderBottom: "1px solid #2E4055" },
  td: { padding: "10px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "top" as const },
};

const actionColor: Record<string, string> = {
  clinician_verified: "#10B981",
  clinician_rejected: "#F43F5E",
  clinician_updated:  "#2E8B9A",
  review_published:   "#10B981",
  review_removed:     "#F43F5E",
};

export default async function AuditLogPage() {
  await requireAdmin();
  const sb = getAdminSupabase();

  const { data: logs } = await sb
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Audit Log</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>Immutable record of all admin actions</div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>Time</th>
                <th style={S.th}>Admin</th>
                <th style={S.th}>Action</th>
                <th style={S.th}>Target ID</th>
                <th style={S.th}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {(logs ?? []).length === 0 && (
                <tr><td colSpan={5} style={{ ...S.td, textAlign: "center", color: "#526070", padding: "40px" }}>No actions recorded yet</td></tr>
              )}
              {(logs ?? []).map((l: any) => (
                <tr key={l.id}>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11, whiteSpace: "nowrap" }}>
                    {new Date(l.created_at).toLocaleString()}
                  </td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>{l.admin_email}</td>
                  <td style={S.td}>
                    <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", color: actionColor[l.action] ?? "#8CA0B5" }}>
                      {l.action}
                    </span>
                  </td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 10, color: "#526070" }}>
                    {l.target_id?.slice(0, 8)}…
                  </td>
                  <td style={{ ...S.td, fontSize: 11, color: "#526070", fontFamily: "ui-monospace, monospace" }}>
                    {l.payload ? JSON.stringify(l.payload) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
