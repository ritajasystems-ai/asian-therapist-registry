import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";

export const revalidate = 0;

const PAGE_SIZE = 100;
const TZ = "Asia/Kathmandu";

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "auto" as const },
  th: { fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" as const, color: "#8CA0B5", padding: "12px 14px", textAlign: "left" as const, borderBottom: "1px solid #2E4055", whiteSpace: "nowrap" as const },
  td: { padding: "12px 14px", fontSize: 13, color: "#B9C6D4", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const },
};

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com,ritajasystems@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

/** Dates in Nepal time, the same clock as the clinician list. */
function fmt(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/** Reads every row of a query in 1000-row pages, so no list is silently cut off. */
async function allRows(make: (from: number, to: number) => any): Promise<any[]> {
  const out: any[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await make(from, from + 999);
    const rows = (data ?? []) as any[];
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}

/** Last sign-in time for every auth user, keyed by user id. */
async function getLastSignIns() {
  const sb = getAdminSupabase();
  const map = new Map<string, string | null>();
  for (let page = 1; ; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
    if (error || !data) break;
    for (const u of data.users) map.set(u.id, u.last_sign_in_at ?? null);
    if (data.users.length < 1000) break;
  }
  return map;
}

const STATUS_STYLE: Record<string, { label: string; color: string }> = {
  new: { label: "not opened", color: "#F59E0B" },
  viewed: { label: "opened", color: "#60A5FA" },
  replied: { label: "replied", color: "#10B981" },
  closed: { label: "closed", color: "#8CA0B5" },
};

export default async function PatientsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdmin();
  const sb = getAdminSupabase();
  const sp = await searchParams;

  const profiles = await allRows((from, to) =>
    sb.from("profiles")
      .select("id, full_name, email, created_at")
      .eq("account_type", "patient")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to)
  );
  const patients = profiles.filter((p) => !ADMIN_EMAILS.includes((p.email ?? "").toLowerCase()));

  const inquiries = await allRows((from, to) =>
    sb.from("inquiries")
      .select("id, patient_email, status, replied_at, created_at, clinicians(full_name)")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to)
  );
  const enquiriesByEmail = new Map<string, any[]>();
  for (const i of inquiries) {
    const key = (i.patient_email ?? "").toLowerCase();
    const list = enquiriesByEmail.get(key) ?? [];
    list.push(i);
    enquiriesByEmail.set(key, list);
  }

  const lastSignIn = await getLastSignIns();

  const total = patients.length;
  const withEnquiry = patients.filter((p) => (enquiriesByEmail.get((p.email ?? "").toLowerCase())?.length ?? 0) > 0).length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, parseInt(sp.page ?? "1", 10) || 1), pages);
  const from = (page - 1) * PAGE_SIZE;
  const visible = patients.slice(from, from + PAGE_SIZE);

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#E8EDF3" }}>Patient Accounts</div>
        <div style={{ fontSize: 13, color: "#8CA0B5", marginTop: 3 }}>
          {total} registered {total === 1 ? "patient" : "patients"} · {withEnquiry} {withEnquiry === 1 ? "has" : "have"} sent an enquiry
          {total > 0 && <> · showing {from + 1}–{Math.min(from + PAGE_SIZE, total)}</>}
        </div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={S.th}>#</th>
                <th style={S.th}>Name</th>
                <th style={S.th}>Email</th>
                <th style={S.th}>Registered (NPT)</th>
                <th style={S.th}>Last sign-in (NPT)</th>
                <th style={{ ...S.th, textAlign: "right" as const }}>Enquiries</th>
                <th style={S.th}>Clinicians contacted and status</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr><td colSpan={7} style={{ ...S.td, textAlign: "center", color: "#8CA0B5", padding: "40px" }}>No patients registered yet</td></tr>
              )}
              {visible.map((p, i) => {
                const enq = enquiriesByEmail.get((p.email ?? "").toLowerCase()) ?? [];
                const signed = lastSignIn.get(p.id);
                return (
                  <tr key={p.id}>
                    <td style={{ ...S.td, color: "#8CA0B5" }}>{from + i + 1}</td>
                    <td style={{ ...S.td, color: "#E8EDF3", fontWeight: 500 }}>{p.full_name || "—"}</td>
                    <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{p.email}</td>
                    <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 12 }}>{fmt(p.created_at)}</td>
                    <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 12, color: signed ? "#B9C6D4" : "#5C6E84" }}>{signed ? fmt(signed) : "never"}</td>
                    <td style={{ ...S.td, textAlign: "right" as const, color: enq.length ? "#E8EDF3" : "#5C6E84" }}>{enq.length}</td>
                    <td style={{ ...S.td, whiteSpace: "normal" as const, minWidth: 260 }}>
                      {enq.length === 0 ? (
                        <span style={{ color: "#5C6E84" }}>—</span>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          {enq.slice(0, 5).map((e) => {
                            const clin = Array.isArray(e.clinicians) ? e.clinicians[0] : e.clinicians;
                            const st = e.replied_at ? STATUS_STYLE.replied : STATUS_STYLE[e.status] ?? STATUS_STYLE.new;
                            return (
                              <div key={e.id} style={{ fontSize: 12 }}>
                                <span style={{ color: "#E8EDF3" }}>{clin?.full_name ?? "Unknown clinician"}</span>
                                <span style={{ color: st.color, marginLeft: 8, fontWeight: 600 }}>{st.label}</span>
                                <span style={{ color: "#5C6E84", marginLeft: 8 }}>{fmt(e.created_at)}</span>
                              </div>
                            );
                          })}
                          {enq.length > 5 && <div style={{ fontSize: 12, color: "#8CA0B5" }}>+ {enq.length - 5} more in <Link href="/admin/inquiries" style={{ color: "#2E8B9A" }}>Inquiries</Link></div>}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, fontSize: 13, color: "#8CA0B5" }}>
            <div>Page {page} of {pages}</div>
            <div style={{ display: "flex", gap: 8 }}>
              {page > 1 && (
                <Link href={page - 1 === 1 ? "/admin/patients" : `/admin/patients?page=${page - 1}`}
                  style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #2E4055", color: "#B9C6D4", textDecoration: "none" }}>← Previous</Link>
              )}
              {page < pages && (
                <Link href={`/admin/patients?page=${page + 1}`}
                  style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #2E4055", color: "#B9C6D4", textDecoration: "none" }}>Next →</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
