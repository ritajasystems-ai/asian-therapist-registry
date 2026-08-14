import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export const revalidate = 0;

async function getData() {
  const sb = getAdminSupabase();

  const now = new Date();
  const d7 = new Date(now); d7.setDate(now.getDate() - 7);
  const d14 = new Date(now); d14.setDate(now.getDate() - 14);

  const [
    { count: totalCount },
    { data: byCountry },
    { data: byType },
    { data: byStatus },
    { data: byTier },
    { count: thisWeek },
    { count: lastWeek },
  ] = await Promise.all([
    sb.from("clinicians").select("*", { count: "exact", head: true }).is("deleted_at", null),
    sb.from("clinicians").select("country").is("deleted_at", null).neq("country", null),
    sb.from("clinicians").select("clinician_type").is("deleted_at", null),
    sb.from("clinicians").select("verification_status").is("deleted_at", null),
    sb.from("clinicians").select("subscription_tier").is("deleted_at", null),
    sb.from("clinicians").select("*", { count: "exact", head: true }).is("deleted_at", null).gte("created_at", d7.toISOString()),
    sb.from("clinicians").select("*", { count: "exact", head: true }).is("deleted_at", null).gte("created_at", d14.toISOString()).lt("created_at", d7.toISOString()),
  ]);

  function groupCount(arr: any[], key: string) {
    const map: Record<string, number> = {};
    for (const row of arr ?? []) {
      const v = (row[key] ?? "unknown").toLowerCase();
      map[v] = (map[v] ?? 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }

  return {
    total: totalCount ?? 0,
    byCountry: groupCount(byCountry ?? [], "country").slice(0, 10),
    byType: groupCount(byType ?? [], "clinician_type"),
    byStatus: groupCount(byStatus ?? [], "verification_status"),
    byTier: groupCount(byTier ?? [], "subscription_tier"),
    thisWeek: thisWeek ?? 0,
    lastWeek: lastWeek ?? 0,
  };
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 20 },
  cardHead: { padding: "14px 20px", borderBottom: "1px solid #2E4055" },
};

function BarTable({ rows, total, accentColor = "#2E8B9A" }: { rows: [string, number][]; total: number; accentColor?: string }) {
  const max = rows[0]?.[1] ?? 1;
  return (
    <div style={{ padding: "0 0 4px" }}>
      {rows.map(([label, count]) => (
        <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 20px" }}>
          <div style={{ width: 120, fontSize: 12, color: "#8CA0B5", textTransform: "capitalize", flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
          <div style={{ flex: 1, background: "#0F1623", borderRadius: 3, height: 6, overflow: "hidden" }}>
            <div style={{ width: `${(count / max) * 100}%`, height: "100%", background: accentColor, borderRadius: 3, transition: "width 0.3s" }} />
          </div>
          <div style={{ width: 32, textAlign: "right", fontSize: 12, fontWeight: 600, color: "#E8EDF3", flexShrink: 0 }}>{count}</div>
          <div style={{ width: 40, textAlign: "right", fontSize: 11, color: "#526070", flexShrink: 0 }}>{total ? Math.round((count / total) * 100) : 0}%</div>
        </div>
      ))}
    </div>
  );
}

export default async function AnalyticsPage() {
  await requireAdmin();
  const d = await getData();

  const growth = d.lastWeek === 0 ? null : Math.round(((d.thisWeek - d.lastWeek) / d.lastWeek) * 100);
  const growthColor = growth === null ? "#526070" : growth >= 0 ? "#10B981" : "#F43F5E";
  const growthLabel = growth === null ? "—" : `${growth >= 0 ? "+" : ""}${growth}%`;

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Analytics</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>Clinician growth and distribution</div>
      </div>

      <div style={S.content}>
        {/* Top stat row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total Clinicians", value: d.total, color: "#2E8B9A" },
            { label: "Signups This Week", value: d.thisWeek, color: "#10B981" },
            { label: "Signups Last Week", value: d.lastWeek, color: "#8CA0B5" },
            { label: "Week-over-Week", value: growthLabel, color: growthColor },
          ].map((s) => (
            <div key={s.label} style={{ ...S.card, marginBottom: 0, padding: "18px 20px", borderLeft: `3px solid ${s.color}` }}>
              <div style={{ fontSize: 12, color: "#8CA0B5", marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          {/* By Country */}
          <div style={S.card}>
            <div style={S.cardHead}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>By Country</div>
              <div style={{ fontSize: 11, color: "#526070", marginTop: 2 }}>Top 10</div>
            </div>
            {d.byCountry.length === 0
              ? <div style={{ padding: "30px", textAlign: "center", color: "#526070", fontSize: 13 }}>No data</div>
              : <BarTable rows={d.byCountry} total={d.total} accentColor="#2E8B9A" />}
          </div>

          {/* By Clinician Type */}
          <div style={S.card}>
            <div style={S.cardHead}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>By Clinician Type</div>
            </div>
            {d.byType.length === 0
              ? <div style={{ padding: "30px", textAlign: "center", color: "#526070", fontSize: 13 }}>No data</div>
              : <BarTable rows={d.byType} total={d.total} accentColor="#F59E0B" />}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* By Verification Status */}
          <div style={S.card}>
            <div style={S.cardHead}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>By Verification Status</div>
            </div>
            {d.byStatus.length === 0
              ? <div style={{ padding: "30px", textAlign: "center", color: "#526070", fontSize: 13 }}>No data</div>
              : <BarTable rows={d.byStatus} total={d.total} accentColor="#10B981" />}
          </div>

          {/* By Tier */}
          <div style={S.card}>
            <div style={S.cardHead}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>By Subscription Tier</div>
            </div>
            {d.byTier.length === 0
              ? <div style={{ padding: "30px", textAlign: "center", color: "#526070", fontSize: 13 }}>No data</div>
              : <BarTable rows={d.byTier} total={d.total} accentColor="#F43F5E" />}
          </div>
        </div>
      </div>
    </>
  );
}
