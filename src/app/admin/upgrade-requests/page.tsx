import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import ApproveButton from "./ApproveButton";

export const revalidate = 0;

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "12px 16px", textAlign: "left" as const, borderBottom: "1px solid #2E4055" },
  td: { padding: "11px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const },
};

export default async function UpgradeRequestsPage() {
  await requireAdmin();
  const sb = getAdminSupabase();

  const { data: requests } = await sb
    .from("upgrade_requests")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  const rows = requests ?? [];
  const pending = rows.filter((r: { status: string }) => r.status === "pending");

  return (
    <>
      <div style={S.topbar}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Upgrade Requests</div>
          <div style={{ fontSize: 12, color: "#526070", marginTop: 1 }}>
            {pending.length} pending · {rows.length} total
          </div>
        </div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={S.th}>Clinician</th>
                <th style={S.th}>From</th>
                <th style={S.th}>To</th>
                <th style={S.th}>Requested</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={6} style={{ ...S.td, textAlign: "center", color: "#526070", padding: 40 }}>No upgrade requests yet</td></tr>
              )}
              {rows.map((r: {
                id: string;
                clinician_id: string;
                clinician_name: string;
                clinician_email: string;
                current_tier: string;
                requested_tier: string;
                created_at: string;
                status: string;
              }) => (
                <tr key={r.id}>
                  <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500 }}>
                    <div>{r.clinician_name}</div>
                    <div style={{ fontSize: 11, color: "#526070" }}>{r.clinician_email}</div>
                  </td>
                  <td style={S.td}><span style={{ textTransform: "capitalize" }}>{r.current_tier}</span></td>
                  <td style={{ ...S.td, color: "#F59E0B", fontWeight: 600, textTransform: "capitalize" }}>{r.requested_tier}</td>
                  <td style={{ ...S.td, fontSize: 11, fontFamily: "ui-monospace,monospace" }}>
                    {new Date(r.created_at).toLocaleDateString()}
                  </td>
                  <td style={S.td}>
                    {r.status === "pending" && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(245,158,11,0.15)", color: "#F59E0B", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Pending</span>}
                    {r.status === "approved" && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(16,185,129,0.12)", color: "#10B981", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Approved</span>}
                    {r.status === "rejected" && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, background: "rgba(244,63,94,0.12)", color: "#F43F5E", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>Rejected</span>}
                  </td>
                  <td style={S.td}>
                    {r.status === "pending" && (
                      <div style={{ display: "flex", gap: 8 }}>
                        <ApproveButton requestId={r.id} clinicianId={r.clinician_id} tier={r.requested_tier} action="approve" />
                        <ApproveButton requestId={r.id} clinicianId={r.clinician_id} tier={r.requested_tier} action="reject" />
                      </div>
                    )}
                    {r.clinician_id && (
                      <Link href={`/admin/clinicians/${r.clinician_id}`} style={{ fontSize: 11, color: "#526070", textDecoration: "none", display: "block", marginTop: 4 }}>
                        View clinician →
                      </Link>
                    )}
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
