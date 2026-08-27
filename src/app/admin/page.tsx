import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";

export const revalidate = 30;

async function getStats() {
  const sb = getAdminSupabase();
  const [
    { count: totalClinicians },
    { count: pendingVerification },
    { count: totalPatients },
    { count: flaggedReviews },
    { data: recentSignups },
    { data: statusRows },
    { data: tierRows },
  ] = await Promise.all([
    sb.from("clinicians").select("*", { count: "exact", head: true }).is("deleted_at", null),
    sb.from("clinicians").select("*", { count: "exact", head: true }).eq("verification_status", "pending").is("deleted_at", null),
    sb.from("profiles").select("*", { count: "exact", head: true }).eq("account_type", "patient"),
    sb.from("reviews").select("*", { count: "exact", head: true }).in("status", ["pending", "flagged"]),
    sb.from("clinicians")
      .select("id, slug, clinician_type, country, verification_status, subscription_tier, created_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(8),
    sb.from("clinicians").select("verification_status").is("deleted_at", null),
    sb.from("clinicians").select("subscription_tier").is("deleted_at", null),
  ]);

  const countBy = (rows: any[] | null, key: string) => {
    const map: Record<string, number> = {};
    for (const row of rows ?? []) {
      const v = row[key] ?? "unknown";
      map[v] = (map[v] ?? 0) + 1;
    }
    return map;
  };

  return {
    totalClinicians,
    pendingVerification,
    totalPatients,
    flaggedReviews,
    recentSignups: recentSignups ?? [],
    statusCounts: countBy(statusRows, "verification_status"),
    tierCounts: countBy(tierRows, "subscription_tier"),
  };
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  statGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 28 },
  statCard: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, padding: "16px 18px" },
  label: { fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "#526070" },
  val: { fontSize: 26, fontWeight: 700, color: "#E8EDF3", margin: "6px 0 2px", lineHeight: 1, fontVariantNumeric: "tabular-nums" as const },
  bar: { height: 3, borderRadius: 2, marginTop: 12 },
  sectionTitle: { fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "#2E8B9A", marginBottom: 4 },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const },
  cardHead: { padding: "14px 18px", borderBottom: "1px solid #2E4055", display: "flex", alignItems: "center", justifyContent: "space-between" },
  cardTitle: { fontSize: 13, fontWeight: 600, color: "#E8EDF3" },
  th: { fontSize: 10, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" as const, color: "#526070", padding: "0 16px 10px", textAlign: "left" as const },
  td: { padding: "10px 16px", fontSize: 12, color: "#8CA0B5", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const },
};

function StatusChip({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    pending:  ["rgba(245,158,11,0.15)", "#F59E0B"],
    verified: ["rgba(16,185,129,0.12)", "#10B981"],
    paused:   ["rgba(148,163,184,0.15)", "#94A3B8"],
    rejected: ["rgba(244,63,94,0.12)",  "#F43F5E"],
  };
  const [bg, color] = map[status] ?? ["#253347", "#8CA0B5"];
  return <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", padding: "2px 8px", borderRadius: 20, background: bg, color }}>{status}</span>;
}

function TierChip({ tier }: { tier: string }) {
  const map: Record<string, [string, string]> = {
    free:         ["#253347", "#8CA0B5"],
    professional: ["rgba(46,139,154,0.15)", "#2E8B9A"],
    featured:     ["rgba(245,158,11,0.15)", "#F59E0B"],
  };
  const [bg, color] = map[tier] ?? ["#253347", "#8CA0B5"];
  return <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", padding: "2px 8px", borderRadius: 20, background: bg, color }}>{tier}</span>;
}

export default async function AdminDashboard() {
  await requireAdmin();
  const { totalClinicians, pendingVerification, totalPatients, flaggedReviews, recentSignups, statusCounts, tierCounts } = await getStats();

  return (
    <>
      <div style={S.topbar}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Dashboard</div>
          <div style={{ fontSize: 12, color: "#526070", marginTop: 1 }}>Site-wide overview</div>
        </div>
      </div>

      <div style={S.content}>
        {/* STAT CARDS */}
        <div style={S.statGrid}>
          {[
            { label: "Total clinicians", value: totalClinicians ?? 0, change: "All time", barColor: "#2E8B9A", barW: "70%" },
            { label: "Pending verification", value: pendingVerification ?? 0, change: "Needs action", barColor: "#F59E0B", barW: "40%", alert: (pendingVerification ?? 0) > 0 },
            { label: "Patients registered", value: totalPatients ?? 0, change: "All time", barColor: "#10B981", barW: "50%" },
            { label: "Flagged reviews", value: flaggedReviews ?? 0, change: "Awaiting moderation", barColor: "#F43F5E", barW: "20%", alert: (flaggedReviews ?? 0) > 0 },
          ].map((s) => (
            <div key={s.label} style={S.statCard}>
              <div style={S.label}>{s.label}</div>
              <div style={{ ...S.val, color: s.alert ? "#F59E0B" : "#E8EDF3" }}>{s.value}</div>
              <div style={{ fontSize: 11, color: s.alert ? "#F59E0B" : "#10B981" }}>{s.change}</div>
              <div style={{ ...S.bar, background: s.barColor, width: s.barW }}></div>
            </div>
          ))}
        </div>

        {/* QUICK ACTIONS */}
        {(pendingVerification ?? 0) > 0 && (
          <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 10, padding: "14px 18px", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>⚠</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#F59E0B" }}>{pendingVerification} clinician{(pendingVerification ?? 0) > 1 ? "s" : ""} awaiting verification</div>
                <div style={{ fontSize: 12, color: "#8CA0B5", marginTop: 2 }}>Review credentials and approve or reject applications</div>
              </div>
            </div>
            <Link href="/admin/verification" style={{ background: "#F59E0B", color: "#000", fontSize: 12, fontWeight: 600, padding: "8px 16px", borderRadius: 6, textDecoration: "none" }}>
              Review now →
            </Link>
          </div>
        )}

        {/* STATUS / TIER BREAKDOWN */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
          <div style={S.card}>
            <div style={S.cardHead}>
              <div style={S.cardTitle}>Clinicians by status</div>
              <Link href="/admin/analytics" style={{ fontSize: 11, color: "#2E8B9A", textDecoration: "none" }}>Full analytics →</Link>
            </div>
            <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
              {(["verified", "pending", "paused", "rejected"] as const).map((s) => (
                <Link key={s} href={`/admin/clinicians?status=${s}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", textDecoration: "none" }}>
                  <StatusChip status={s} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>{statusCounts[s] ?? 0}</span>
                </Link>
              ))}
            </div>
          </div>

          <div style={S.card}>
            <div style={S.cardHead}>
              <div style={S.cardTitle}>Clinicians by tier</div>
              <Link href="/admin/billing" style={{ fontSize: 11, color: "#2E8B9A", textDecoration: "none" }}>Billing & Tiers →</Link>
            </div>
            <div style={{ padding: "14px 18px", display: "flex", flexDirection: "column", gap: 10 }}>
              {(["free", "professional", "featured"] as const).map((t) => (
                <Link key={t} href={`/admin/clinicians?tier=${t}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", textDecoration: "none" }}>
                  <TierChip tier={t} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>{tierCounts[t] ?? 0}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* RECENT SIGNUPS */}
        <div style={{ marginBottom: 6 }}>
          <div style={S.sectionTitle}>Recent clinician signups</div>
        </div>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>Clinician</th>
                <th style={S.th}>Type</th>
                <th style={S.th}>Country</th>
                <th style={S.th}>Tier</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Signed up</th>
                <th style={S.th}></th>
              </tr>
            </thead>
            <tbody>
              {recentSignups.length === 0 && (
                <tr><td colSpan={7} style={{ ...S.td, textAlign: "center", color: "#526070", padding: "32px 16px" }}>No clinicians yet</td></tr>
              )}
              {recentSignups.map((c: any) => (
                <tr key={c.id} style={{ borderBottom: "1px solid #2E4055" }}>
                  <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500 }}>
                    {c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                  </td>
                  <td style={S.td}>{c.clinician_type}</td>
                  <td style={S.td}>{c.country}</td>
                  <td style={S.td}><TierChip tier={c.subscription_tier} /></td>
                  <td style={S.td}><StatusChip status={c.verification_status} /></td>
                  <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 11 }}>
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td style={S.td}>
                    <Link href={`/admin/clinicians/${c.id}`} style={{ color: "#2E8B9A", fontSize: 12, textDecoration: "none" }}>View →</Link>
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
