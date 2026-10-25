import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export const revalidate = 0;

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "12px 16px", textAlign: "left" as const, borderBottom: "1px solid #2E4055" },
  td: { padding: "11px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const },
};

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com,ritajasystems@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export default async function PatientsPage() {
  await requireAdmin();
  const sb = getAdminSupabase();

  const { data: rows } = await sb
    .from("profiles")
    .select("id, full_name, email, created_at")
    .eq("account_type", "patient")
    .order("created_at", { ascending: false })
    .limit(100);

  const patients = (rows ?? []).filter((p) => !ADMIN_EMAILS.includes((p.email ?? "").toLowerCase()));

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Patient Accounts</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>{(patients ?? []).length} registered patients</div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>Name</th>
                <th style={S.th}>Email</th>
                <th style={S.th}>Registered</th>
              </tr>
            </thead>
            <tbody>
              {(patients ?? []).length === 0 && (
                <tr><td colSpan={3} style={{ ...S.td, textAlign: "center", color: "#526070", padding: "40px" }}>No patients registered yet</td></tr>
              )}
              {(patients ?? []).map((p: any) => (
                <tr key={p.id}>
                  <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500 }}>{p.full_name || "—"}</td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>{p.email}</td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>{new Date(p.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
