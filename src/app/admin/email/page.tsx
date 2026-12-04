import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { getUnfinishedClinicianApplicants } from "@/lib/unfinished-applicants";

export const revalidate = 0;

async function getSegmentCounts() {
  const sb = getAdminSupabase();
  const [
    { count: allClinicians },
    { count: verified },
    { count: pending },
    { count: allPatients },
  ] = await Promise.all([
    sb.from("clinicians").select("*", { count: "exact", head: true }).is("deleted_at", null),
    sb.from("clinicians").select("*", { count: "exact", head: true }).eq("verification_status", "verified").is("deleted_at", null),
    sb.from("clinicians").select("*", { count: "exact", head: true }).eq("verification_status", "pending").is("deleted_at", null),
    sb.from("profiles").select("*", { count: "exact", head: true }).eq("account_type", "patient"),
  ]);
  const unfinished = await getUnfinishedClinicianApplicants(sb);
  return {
    all_clinicians: allClinicians ?? 0,
    verified_clinicians: verified ?? 0,
    pending_clinicians: pending ?? 0,
    all_patients: allPatients ?? 0,
    unfinished_clinician_applicants: unfinished.length,
  };
}

async function getEmailLog() {
  const sb = getAdminSupabase();
  try {
    const { data } = await sb
      .from("email_log")
      .select("id, created_at, segment, subject, recipient_count, sent_by")
      .order("created_at", { ascending: false })
      .limit(20);
    return data ?? [];
  } catch {
    return [];
  }
}

// Fallback: read from audit_log if email_log doesn't exist
async function getEmailAuditLog() {
  const sb = getAdminSupabase();
  try {
    const { data } = await sb
      .from("audit_log")
      .select("id, created_at, admin_email, payload")
      .in("action", ["email_sent", "email_blast_sent"])
      .order("created_at", { ascending: false })
      .limit(20);
    return (data ?? []).map((row: any) => ({
      id: row.id,
      created_at: row.created_at,
      segment: row.payload?.segment ?? "—",
      subject: row.payload?.subject ?? "—",
      recipient_count: row.payload?.recipient_count ?? 0,
      sent_by: row.admin_email,
    }));
  } catch {
    return [];
  }
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 20 },
  cardHead: { padding: "14px 20px", borderBottom: "1px solid #2E4055" },
  label: { fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "#526070", marginBottom: 6 } as React.CSSProperties,
  input: { background: "#0F1623", border: "1px solid #2E4055", color: "#E8EDF3", borderRadius: 6, padding: "9px 12px", fontSize: 13, width: "100%", boxSizing: "border-box" as const },
};

const SEGMENTS = [
  { value: "all_clinicians", label: "All Clinicians" },
  { value: "verified_clinicians", label: "Verified Clinicians" },
  { value: "pending_clinicians", label: "Pending Clinicians" },
  { value: "all_patients", label: "All Patients" },
  { value: "unfinished_clinician_applicants", label: "Unfinished clinician applications" },
];

export default async function EmailPage() {
  await requireAdmin();
  const [counts, emailLog] = await Promise.all([getSegmentCounts(), getEmailLog()]);
  const log = emailLog.length > 0 ? emailLog : await getEmailAuditLog();

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Email Blasts</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>Compose and send email to segments — logged to audit trail</div>
      </div>

      <div style={S.content}>
        {/* Compose Form */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Compose Email</div>
            <div style={{ fontSize: 11, color: "#526070", marginTop: 3 }}>
              Sends via Gmail SMTP (hello@asiantherapist.app), capped at 200 recipients per blast. Gmail's ~500/day
              limit is shared with signup &amp; verification emails — use Brevo for large marketing campaigns.
            </div>
          </div>
          <div style={{ padding: "20px" }}>
            <form action="/api/admin/send-email" method="POST">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
                <div>
                  <div style={S.label}>Recipient Segment</div>
                  <select name="segment" required style={{ ...S.input }}>
                    {SEGMENTS.map((seg) => (
                      <option key={seg.value} value={seg.value}>
                        {seg.label} ({counts[seg.value as keyof typeof counts]} recipients)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <div style={S.label}>Preview — Recipient Count</div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    {SEGMENTS.map((seg) => (
                      <div key={seg.value} style={{ background: "#0F1623", border: "1px solid #2E4055", borderRadius: 6, padding: "6px 10px", display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 11, color: "#8CA0B5" }}>{seg.label.split(" ")[0]}</span>
                        <span style={{ fontSize: 11, fontWeight: 600, color: "#2E8B9A" }}>{counts[seg.value as keyof typeof counts]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <div style={S.label}>Subject</div>
                <input name="subject" type="text" required placeholder="Email subject line…" style={S.input} />
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={S.label}>Body</div>
                <textarea name="body" required rows={8} placeholder="Email body (plain text)…" style={{ ...S.input, resize: "vertical" as const, fontFamily: "inherit", lineHeight: 1.6 }} />
              </div>

              <button type="submit" style={{ background: "#2E8B9A", border: "none", color: "#fff", fontSize: 13, fontWeight: 600, padding: "10px 24px", borderRadius: 6, cursor: "pointer" }}>
                ✉️ Send Email Blast
              </button>
              <span style={{ marginLeft: 12, fontSize: 12, color: "#526070" }}>Sends immediately — there is no undo. Logged to the audit trail.</span>
            </form>
          </div>
        </div>

        {/* Email Log */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Sent Email Log</div>
          </div>
          {log.length === 0 ? (
            <div style={{ padding: "40px", textAlign: "center", color: "#526070" }}>
              <div style={{ fontSize: 28, marginBottom: 10 }}>✉️</div>
              <div style={{ fontSize: 14, color: "#8CA0B5" }}>No emails sent yet</div>
              <div style={{ fontSize: 12, marginTop: 6 }}>Email blast history will appear here</div>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #2E4055" }}>
                    {["Date", "Segment", "Subject", "Recipients", "Sent By"].map((h) => (
                      <th key={h} style={{ padding: "10px 16px", textAlign: "left", fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#526070" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {log.map((row: any, i: number) => (
                    <tr key={row.id} style={{ borderBottom: i < log.length - 1 ? "1px solid #253347" : "none" }}>
                      <td style={{ padding: "10px 16px", color: "#526070", fontSize: 12 }}>{new Date(row.created_at).toLocaleString()}</td>
                      <td style={{ padding: "10px 16px", color: "#8CA0B5", textTransform: "capitalize" }}>{(row.segment ?? "").replace(/_/g, " ")}</td>
                      <td style={{ padding: "10px 16px", color: "#E8EDF3" }}>{row.subject}</td>
                      <td style={{ padding: "10px 16px", color: "#2E8B9A", fontWeight: 600 }}>{row.recipient_count}</td>
                      <td style={{ padding: "10px 16px", color: "#526070", fontSize: 12 }}>{row.sent_by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
