import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import RowActions from "./RowActions";

export const revalidate = 0;

const PAGE_SIZE = 50;
const TZ = "Asia/Kathmandu";

type SP = { status?: string; tier?: string; spam?: string; q?: string; page?: string };

/** Dates are shown in Nepal time so every admin sees the same clock. */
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

async function getClinicians(sp: SP) {
  const sb = getAdminSupabase();
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const from = (page - 1) * PAGE_SIZE;

  let q = sb.from("clinicians")
    .select(
      "id, full_name, slug, email, photo_url, clinician_type, country, city, signup_ip, signup_country, verification_status, subscription_tier, accepting_patients, created_at, rejection_reason",
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .order("id")
    .range(from, from + PAGE_SIZE - 1);

  if (sp.spam === "1") {
    // Spam has no dedicated status: it is a rejection whose reason was tagged as spam/fake/test.
    q = q.eq("verification_status", "rejected").ilike("rejection_reason", "%spam%");
  }
  if (sp.status) q = q.eq("verification_status", sp.status);
  if (sp.tier) q = q.eq("subscription_tier", sp.tier);

  // Strip characters that have a meaning inside PostgREST filter strings.
  const term = (sp.q ?? "").replace(/[%,()*"\\]/g, " ").trim();
  if (term) q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);

  const { data, count } = await q;
  return { rows: (data ?? []) as any[], total: count ?? 0, page, from };
}

/** Enquiry counts per clinician, for the rows on this page only. */
async function getEnquiryStats(ids: string[]) {
  const stats = new Map<string, { received: number; replied: number; awaiting: number }>();
  if (ids.length === 0) return stats;
  const sb = getAdminSupabase();

  for (let from = 0; ; from += 1000) {
    const { data } = await sb.from("inquiries")
      .select("id, clinician_id, replied_at, status")
      .in("clinician_id", ids)
      .order("id")
      .range(from, from + 999);
    const rows = (data ?? []) as any[];
    for (const r of rows) {
      const s = stats.get(r.clinician_id) ?? { received: 0, replied: 0, awaiting: 0 };
      s.received++;
      if (r.replied_at) s.replied++;
      else if (r.status !== "closed") s.awaiting++;
      stats.set(r.clinician_id, s);
    }
    if (rows.length < 1000) break;
  }
  return stats;
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" as const } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "auto" as const },
  th: { fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" as const, color: "#8CA0B5", padding: "12px 14px", textAlign: "left" as const, borderBottom: "1px solid #2E4055", whiteSpace: "nowrap" as const, background: "#1E2A3A" },
  td: { padding: "12px 14px", fontSize: 13, color: "#B9C6D4", borderBottom: "1px solid #2E4055", verticalAlign: "middle" as const, whiteSpace: "nowrap" as const },
  sticky: { position: "sticky" as const, background: "#1E2A3A", zIndex: 1 },
};

function Chip({ label, bg, color }: { label: string; bg: string; color: string }) {
  return <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" as const, padding: "3px 9px", borderRadius: 20, background: bg, color }}>{label}</span>;
}

function StatusChip({ s }: { s: string }) {
  if (s === "verified") return <Chip label="verified" bg="rgba(16,185,129,0.12)" color="#10B981" />;
  if (s === "pending")  return <Chip label="pending"  bg="rgba(245,158,11,0.15)" color="#F59E0B" />;
  if (s === "paused")   return <Chip label="paused"   bg="rgba(148,163,184,0.15)" color="#94A3B8" />;
  return <Chip label="rejected" bg="rgba(244,63,94,0.12)" color="#F43F5E" />;
}

function TierChip({ t }: { t: string }) {
  if (t === "featured")     return <Chip label="featured"     bg="rgba(245,158,11,0.15)" color="#F59E0B" />;
  if (t === "professional") return <Chip label="professional" bg="rgba(46,139,154,0.15)" color="#2E8B9A" />;
  return <Chip label="free" bg="#253347" color="#8CA0B5" />;
}

export default async function CliniciansPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const sp = await searchParams;
  const { rows, total, page, from } = await getClinicians(sp);
  const stats = await getEnquiryStats(rows.map((c) => c.id));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const current: SP = {
    status: sp.status || undefined,
    tier: sp.tier || undefined,
    spam: sp.spam || undefined,
    q: sp.q?.trim() || undefined,
  };

  // Builds a list URL that keeps every other active filter. Pass undefined to clear one.
  const hrefWith = (over: Partial<SP>) => {
    const merged: SP = { ...current, ...over };
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return `/admin/clinicians${s ? `?${s}` : ""}`;
  };
  const here = hrefWith({ page: page > 1 ? String(page) : undefined });

  // Clicking an active filter switches it off; clicking another value switches it on.
  const toggle = (key: "status" | "tier" | "spam", value: string) => {
    const on = current[key] === value;
    return hrefWith({ [key]: on ? undefined : value });
  };

  const pill = (label: string, href: string, on: boolean) => (
    <Link href={href}
      style={{ fontSize: 13, padding: "6px 13px", borderRadius: 6, border: "1px solid", textDecoration: "none",
        borderColor: on ? "#2E8B9A" : "#2E4055",
        background: on ? "rgba(46,139,154,0.15)" : "transparent",
        color: on ? "#2E8B9A" : "#8CA0B5", whiteSpace: "nowrap" }}>
      {label}
    </Link>
  );

  const anyFilter = Boolean(current.status || current.tier || current.spam);
  const showingFrom = total === 0 ? 0 : from + 1;
  const showingTo = Math.min(from + PAGE_SIZE, total);

  return (
    <>
      <div style={S.topbar}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#E8EDF3" }}>All Clinicians</div>
          <div style={{ fontSize: 13, color: "#8CA0B5", marginTop: 3 }}>
            {total} {total === 1 ? "clinician" : "clinicians"}
            {total > 0 && <> · showing {showingFrom}–{showingTo}</>}
            {current.q && <> · search “{current.q}”</>}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-end" }}>
          <form method="GET" action="/admin/clinicians" style={{ display: "flex", gap: 6 }}>
            {current.status && <input type="hidden" name="status" value={current.status} />}
            {current.tier && <input type="hidden" name="tier" value={current.tier} />}
            {current.spam && <input type="hidden" name="spam" value={current.spam} />}
            <input name="q" defaultValue={current.q ?? ""} placeholder="Search name or email"
              style={{ fontSize: 13, padding: "6px 10px", borderRadius: 6, border: "1px solid #2E4055", background: "#0F1623", color: "#E8EDF3", width: 240 }} />
            <button type="submit" style={{ fontSize: 13, padding: "6px 12px", borderRadius: 6, border: "1px solid #2E8B9A", background: "rgba(46,139,154,0.15)", color: "#2E8B9A", cursor: "pointer" }}>Search</button>
          </form>

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" as const, justifyContent: "flex-end" }}>
            <Link href={hrefWith({ status: undefined, tier: undefined, spam: undefined, page: undefined })}
              style={{ fontSize: 13, padding: "6px 13px", borderRadius: 6, border: "1px solid #2E4055", textDecoration: "none", color: "#8CA0B5", background: "transparent", opacity: anyFilter ? 1 : 0.6 }}>All</Link>
            {pill("Pending", toggle("status", "pending"), current.status === "pending")}
            {pill("Verified", toggle("status", "verified"), current.status === "verified")}
            {pill("Paused", toggle("status", "paused"), current.status === "paused")}
            {pill("Rejected", toggle("status", "rejected"), current.status === "rejected")}
            {pill("Spam", toggle("spam", "1"), current.spam === "1")}
            <span style={{ borderLeft: "1px solid #2E4055", margin: "0 2px" }} />
            {pill("Free", toggle("tier", "free"), current.tier === "free")}
            {pill("Pro", toggle("tier", "professional"), current.tier === "professional")}
            {pill("Featured", toggle("tier", "featured"), current.tier === "featured")}
            <span style={{ borderLeft: "1px solid #2E4055", margin: "0 2px" }} />
            <Link href="/admin/clinicians/deleted" style={{ fontSize: 13, padding: "6px 13px", borderRadius: 6, border: "1px solid #2E4055", textDecoration: "none", color: "#8CA0B5", background: "transparent", whiteSpace: "nowrap" }}>Deleted →</Link>
          </div>
        </div>
      </div>

      <div style={S.content}>
        <div style={S.card}>
          <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontVariantNumeric: "tabular-nums" }}>
            <thead>
              <tr>
                <th style={{ ...S.th, ...S.sticky, left: 0, zIndex: 2, width: 48 }}>#</th>
                <th style={{ ...S.th, ...S.sticky, left: 48, zIndex: 2 }}>Name</th>
                <th style={S.th}>Joined (NPT)</th>
                <th style={S.th}>Email</th>
                <th style={S.th}>Type</th>
                <th style={S.th}>Location (self-reported)</th>
                <th style={S.th}>Signup IP / country</th>
                <th style={S.th}>Status</th>
                <th style={S.th}>Tier</th>
                <th style={S.th}>Accepting</th>
                <th style={{ ...S.th, textAlign: "right" as const }}>Enquiries</th>
                <th style={{ ...S.th, textAlign: "right" as const }}>Replied</th>
                <th style={{ ...S.th, textAlign: "right" as const }}>Awaiting</th>
                <th style={S.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={14} style={{ ...S.td, textAlign: "center", color: "#8CA0B5", padding: "40px" }}>No clinicians match this filter</td></tr>
              )}
              {rows.map((c, i) => {
                const selfCountry = c.country;
                const ipCountry = c.signup_country;
                const countryMismatch = selfCountry && ipCountry && selfCountry !== "Global" && selfCountry !== "Other" && selfCountry !== ipCountry;
                const rowLink = `/admin/clinicians/${c.id}`;
                const cellLink = { color: "inherit", textDecoration: "none", display: "block", padding: "12px 14px" } as React.CSSProperties;
                const st = stats.get(c.id) ?? { received: 0, replied: 0, awaiting: 0 };
                const name = c.full_name ?? c.slug;
                return (
                  <tr key={c.id}>
                    <td style={{ ...S.td, ...S.sticky, left: 0, width: 48, color: "#8CA0B5" }}>{from + i + 1}</td>
                    <td style={{ ...S.td, ...S.sticky, left: 48, color: "#E8EDF3", fontWeight: 500, padding: 0, minWidth: 220 }}>
                      <Link href={rowLink} style={{ ...cellLink, display: "flex", alignItems: "center", gap: 8 }}>
                        {c.photo_url ? (
                          <img src={c.photo_url} alt="" style={{ width: 26, height: 26, borderRadius: "50%", objectFit: "cover" }} />
                        ) : (
                          <span style={{ width: 26, height: 26, borderRadius: "50%", background: "#253347", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#8CA0B5" }}>
                            {name.charAt(0).toUpperCase()}
                          </span>
                        )}
                        {c.full_name ?? c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                      </Link>
                    </td>
                    <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 12, padding: 0 }}>
                      <Link href={rowLink} style={cellLink}>{fmt(c.created_at)}</Link>
                    </td>
                    <td style={{ ...S.td, fontFamily: "ui-monospace, monospace", fontSize: 12, padding: 0 }}>
                      <Link href={rowLink} style={cellLink}>{c.email ?? "—"}</Link>
                    </td>
                    <td style={{ ...S.td, padding: 0 }}>
                      <Link href={rowLink} style={cellLink}>{c.clinician_type}</Link>
                    </td>
                    <td style={{ ...S.td, padding: 0 }}>
                      <Link href={rowLink} style={cellLink}>{[c.city, c.country].filter(Boolean).join(", ") || "—"}</Link>
                    </td>
                    <td style={{ ...S.td, padding: 0 }}>
                      <Link href={rowLink} style={cellLink}>
                        {c.signup_ip ? (
                          <span title={countryMismatch ? `Self-reported "${selfCountry}" doesn't match IP-detected "${ipCountry}"` : undefined}
                            style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, color: countryMismatch ? "#F59E0B" : "#8CA0B5" }}>
                            {c.signup_ip} {ipCountry ? `(${ipCountry})` : ""} {countryMismatch ? "⚠" : ""}
                          </span>
                        ) : (
                          <span style={{ color: "#5C6E84" }}>— pre-tracking</span>
                        )}
                      </Link>
                    </td>
                    <td style={{ ...S.td, padding: 0 }}>
                      <Link href={rowLink} style={cellLink}><StatusChip s={c.verification_status} /></Link>
                    </td>
                    <td style={{ ...S.td, padding: 0 }}>
                      <Link href={rowLink} style={cellLink}><TierChip t={c.subscription_tier} /></Link>
                    </td>
                    <td style={{ ...S.td, padding: 0 }}>
                      <Link href={rowLink} style={{ ...cellLink, display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: c.accepting_patients ? "#10B981" : "#F43F5E", display: "inline-block" }}></span>
                        {c.accepting_patients ? "Yes" : "No"}
                      </Link>
                    </td>
                    <td style={{ ...S.td, textAlign: "right" as const, padding: 0, color: st.received ? "#E8EDF3" : "#5C6E84" }}>
                      <Link href={rowLink} style={cellLink}>{st.received}</Link>
                    </td>
                    <td style={{ ...S.td, textAlign: "right" as const, padding: 0, color: st.replied ? "#10B981" : "#5C6E84" }}>
                      <Link href={rowLink} style={cellLink}>{st.replied}</Link>
                    </td>
                    <td style={{ ...S.td, textAlign: "right" as const, padding: 0, color: st.awaiting ? "#F59E0B" : "#5C6E84" }}>
                      <Link href={rowLink} style={cellLink}>{st.awaiting}</Link>
                    </td>
                    <td style={{ ...S.td, padding: "12px 14px" }}>
                      <Link href={rowLink} style={{ color: "#2E8B9A", fontSize: 13, textDecoration: "none", marginRight: 12 }}>Edit →</Link>
                      {c.verification_status === "verified" ? (
                        <Link href={`/therapists/${c.slug}`} target="_blank" style={{ color: "#8CA0B5", fontSize: 13, textDecoration: "none", marginRight: 12 }}>View ↗</Link>
                      ) : (
                        <span style={{ color: "#5C6E84", fontSize: 13, marginRight: 12 }} title="Not public — only verified profiles are visible">View ↗</span>
                      )}
                      <RowActions
                        id={c.id}
                        name={name}
                        redirectTo={here}
                        canPause={c.verification_status !== "paused"}
                        canReject={c.verification_status !== "rejected"}
                      />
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
                <Link href={hrefWith({ page: page - 1 === 1 ? undefined : String(page - 1) })}
                  style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #2E4055", color: "#B9C6D4", textDecoration: "none" }}>← Previous</Link>
              )}
              {page < pages && (
                <Link href={hrefWith({ page: String(page + 1) })}
                  style={{ padding: "6px 12px", borderRadius: 6, border: "1px solid #2E4055", color: "#B9C6D4", textDecoration: "none" }}>Next →</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
