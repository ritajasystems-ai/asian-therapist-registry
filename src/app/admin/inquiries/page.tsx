import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import NudgeButton from "./NudgeButton";

export const revalidate = 0;

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  statCard: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, padding: "14px 18px", flex: 1 } as React.CSSProperties,
  th: { textAlign: "left" as const, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "10px 14px", borderBottom: "1px solid #2E4055" },
  td: { fontSize: 13, color: "#B9C6D4", padding: "10px 14px", borderBottom: "1px solid #243346", verticalAlign: "top" as const },
};

function ageHours(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 36e5;
}

function ageLabel(iso: string): string {
  const h = ageHours(iso);
  if (h < 1) return `${Math.max(1, Math.round(h * 60))}m`;
  if (h < 24) return `${Math.round(h)}h`;
  return `${Math.round(h / 24)}d`;
}

const STATUS_COLORS: Record<string, string> = {
  new: "#F59E0B",
  viewed: "#60A5FA",
  replied: "#34D399",
  closed: "#526070",
};

export default async function AdminInquiriesPage() {
  await requireAdmin();
  const sb = getAdminSupabase();

  const { data } = await sb
    .from("inquiries")
    .select("id, patient_name, patient_email, topic, status, created_at, replied_at, clinician_id, clinicians(full_name, slug)")
    .order("created_at", { ascending: false })
    .limit(300);

  const rows = (data ?? []).map((r) => {
    const clin = Array.isArray(r.clinicians) ? r.clinicians[0] : r.clinicians;
    return { ...r, clinician: clin as { full_name: string | null; slug: string | null } | null };
  });

  const unanswered = rows.filter((r) => !r.replied_at && r.status !== "closed");
  const overdue = unanswered.filter((r) => ageHours(r.created_at) > 48);
  const respTimes = rows
    .filter((r) => r.replied_at)
    .map((r) => ageHours(r.created_at) - ageHours(r.replied_at as string))
    .sort((a, b) => a - b);
  const medianResp = respTimes.length > 0 ? Math.round(respTimes[Math.floor(respTimes.length / 2)]) : null;

  // Unanswered first (oldest at top — most urgent), then the rest newest-first
  const sorted = [
    ...unanswered.slice().sort((a, b) => a.created_at.localeCompare(b.created_at)),
    ...rows.filter((r) => r.replied_at || r.status === "closed"),
  ];

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Inquiries — platform-wide</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>
          Every patient enquiry across all clinicians. Unanswered ones float to the top, oldest first.
        </div>
      </div>
      <div style={S.content}>
        {/* Stat row */}
        <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
          {[
            { label: "Total (last 300)", value: String(rows.length), color: "#E8EDF3" },
            { label: "Unanswered", value: String(unanswered.length), color: unanswered.length > 0 ? "#F59E0B" : "#34D399" },
            { label: "Unanswered > 48h", value: String(overdue.length), color: overdue.length > 0 ? "#F43F5E" : "#34D399" },
            { label: "Median response (platform)", value: medianResp !== null ? `${medianResp}h` : "—", color: "#E8EDF3" },
          ].map((s) => (
            <div key={s.label} style={S.statCard}>
              <div style={{ fontSize: 11, color: "#526070", marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={S.th}>Patient</th>
                <th style={S.th}>Clinician</th>
                <th style={S.th}>Topic</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Age</th>
                <th style={S.th}>Response</th>
                <th style={S.th}></th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && (
                <tr><td style={{ ...S.td, textAlign: "center", padding: 30 }} colSpan={7}>No inquiries yet.</td></tr>
              )}
              {sorted.map((r) => {
                const isUnanswered = !r.replied_at && r.status !== "closed";
                const isOverdue = isUnanswered && ageHours(r.created_at) > 48;
                return (
                  <tr key={r.id} style={isOverdue ? { background: "rgba(244,63,94,0.07)" } : undefined}>
                    <td style={S.td}>
                      <div style={{ color: "#E8EDF3" }}>{r.patient_name}</div>
                      <div style={{ fontSize: 11, color: "#526070" }}>{r.patient_email}</div>
                    </td>
                    <td style={S.td}>
                      {r.clinician_id ? (
                        <Link href={`/admin/clinicians/${r.clinician_id}`} style={{ color: "#2E8B9A", textDecoration: "none" }}>
                          {r.clinician?.full_name ?? "—"}
                        </Link>
                      ) : (r.clinician?.full_name ?? "—")}
                    </td>
                    <td style={S.td}>{r.topic ?? "—"}</td>
                    <td style={S.td}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: STATUS_COLORS[r.status] ?? "#B9C6D4" }}>
                        {r.status}{isOverdue ? " ⚠" : ""}
                      </span>
                    </td>
                    <td style={S.td}>{ageLabel(r.created_at)}</td>
                    <td style={S.td}>
                      {r.replied_at
                        ? (() => {
                            const h = (new Date(r.replied_at as string).getTime() - new Date(r.created_at).getTime()) / 36e5;
                            return h < 1 ? "replied in <1h" : h < 24 ? `replied in ${Math.round(h)}h` : `replied in ${Math.round(h / 24)}d`;
                          })()
                        : "—"}
                    </td>
                    <td style={S.td}>{isUnanswered && <NudgeButton inquiryId={r.id} />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
