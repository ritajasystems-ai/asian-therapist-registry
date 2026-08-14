import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import PurgeButton from "./PurgeButton";

export const revalidate = 0;

async function getDeleted() {
  const sb = getAdminSupabase();
  const { data } = await sb
    .from("clinicians")
    .select("id, full_name, slug, email, clinician_type, country, verification_status, deleted_at, created_at")
    .not("deleted_at", "is", null)
    .order("deleted_at", { ascending: false })
    .limit(100);
  return data ?? [];
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "auto" as const },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "12px 16px", textAlign: "left" as const, borderBottom: "1px solid #2E4055", whiteSpace: "nowrap" as const },
  td: { padding: "11px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const, whiteSpace: "nowrap" as const },
};

export default async function DeletedCliniciansPage() {
  await requireAdmin();
  const clinicians = await getDeleted();

  return (
    <>
      <div style={S.topbar}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Deleted Clinicians</div>
          <div style={{ fontSize: 12, color: "#526070", marginTop: 1 }}>{clinicians.length} shown — hidden from every list and the public site</div>
        </div>
        <Link href="/admin/clinicians" style={{ fontSize: 12, color: "#2E8B9A", textDecoration: "none" }}>← Back to All Clinicians</Link>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>Name</th>
                <th style={S.th}>Email</th>
                <th style={S.th}>Type</th>
                <th style={S.th}>Last status</th>
                <th style={S.th}>Deleted</th>
                <th style={S.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clinicians.length === 0 && (
                <tr><td colSpan={6} style={{ ...S.td, textAlign: "center", color: "#526070", padding: "40px" }}>Nothing deleted</td></tr>
              )}
              {clinicians.map((c: any) => (
                <tr key={c.id}>
                  <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500 }}>
                    {c.full_name ?? c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                  </td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>{c.email ?? "—"}</td>
                  <td style={S.td}>{c.clinician_type}</td>
                  <td style={S.td}>{c.verification_status}</td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>{new Date(c.deleted_at).toLocaleString()}</td>
                  <td style={S.td}>
                    <form action={`/api/admin/clinicians/${c.id}/restore`} method="POST" style={{ display: "inline", marginRight: 12 }}>
                      <button type="submit" style={{ background: "none", border: "none", color: "#2E8B9A", fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>Restore</button>
                    </form>
                    <PurgeButton id={c.id} />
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
