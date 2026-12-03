import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import { getProfileGaps, profileGapLabels } from "@/lib/clinician-status";

export const revalidate = 0;

async function getPending() {
  const sb = getAdminSupabase();
  const { data } = await sb
    .from("clinicians")
    .select("id, slug, full_name, clinician_type, country, city, bio, photo_url, license_number, license_council, years_experience, languages, specialties, session_formats, fee_amount, fee_currency, countries_served, serve_global, created_at, clinician_credentials(file_url, file_type, uploaded_at)")
    .eq("verification_status", "pending")
    .is("deleted_at", null)
    .order("created_at", { ascending: true });
  return data ?? [];
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 16 },
  cardHead: { padding: "16px 20px", borderBottom: "1px solid #2E4055", display: "flex", alignItems: "center", justifyContent: "space-between" },
  cardBody: { padding: "20px" },
  tag: (bg: string, color: string) => ({ fontSize: 11, padding: "3px 8px", borderRadius: 20, background: bg, color, display: "inline-block" as const, marginRight: 4, marginBottom: 4 }),
  label: { fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "#526070", marginBottom: 4 } as React.CSSProperties,
};

export default async function VerificationQueuePage() {
  await requireAdmin();
  const pending = await getPending();

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Verification Queue</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>
          {pending.length === 0 ? "All caught up — no pending applications" : `${pending.length} application${pending.length !== 1 ? "s" : ""} waiting for review`}
        </div>
      </div>

      <div style={S.content}>
        {pending.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#526070" }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>✓</div>
            <div style={{ fontSize: 15, color: "#8CA0B5" }}>Queue is empty</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>All applications have been reviewed</div>
          </div>
        )}

        {pending.map((c: any) => {
          const gaps = getProfileGaps(c);
          const gapLabel = profileGapLabels(gaps);
          return (
          <div key={c.id} style={S.card}>
            <div style={S.cardHead}>
              <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                {c.photo_url ? (
                  <img src={c.photo_url} alt="" style={{ width: 48, height: 48, borderRadius: 8, objectFit: "cover", border: "1px solid #2E4055", flexShrink: 0 }} />
                ) : (
                  <div style={{ width: 48, height: 48, borderRadius: 8, background: "#253347", border: "1px dashed #526070", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#526070", flexShrink: 0, textAlign: "center", padding: 4 }}>
                    No photo
                  </div>
                )}
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>
                  {c.full_name ?? c.slug}
                </div>
                <div style={{ fontSize: 12, color: "#8CA0B5", marginTop: 2 }}>
                  {c.clinician_type} · {[c.city, c.country].filter(Boolean).join(", ")} · Applied {new Date(c.created_at).toLocaleDateString()}
                </div>
                {gaps.length > 0 && (
                  <div style={{ fontSize: 11, color: "#F59E0B", marginTop: 4 }}>⚠ Missing {gapLabel} — use override approve, or pre-approve to publish when complete</div>
                )}
              </div>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <Link href={`/admin/clinicians/${c.id}`} style={{ color: "#8CA0B5", fontSize: 12, textDecoration: "none", alignSelf: "center", marginRight: 4 }}>Full review →</Link>
                <form action={`/api/admin/verify`} method="POST" style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="action" value="reject" />
                  <input type="hidden" name="redirect_to" value="/admin/verification" />
                  <button type="submit" style={{ background: "rgba(244,63,94,0.12)", border: "1px solid rgba(244,63,94,0.3)", color: "#F43F5E", fontSize: 12, fontWeight: 600, padding: "8px 16px", borderRadius: 6, cursor: "pointer" }}>
                    ✕ Reject
                  </button>
                </form>
                {gaps.length > 0 && (
                  <form action={`/api/admin/verify`} method="POST" style={{ display: "inline" }}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="action" value="preapprove" />
                    <input type="hidden" name="redirect_to" value="/admin/verification" />
                    <button type="submit" title="Credentials OK — publish automatically when profile is complete"
                      style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)", color: "#10B981", fontSize: 12, fontWeight: 600, padding: "8px 16px", borderRadius: 6, cursor: "pointer" }}>
                      Publish when complete
                    </button>
                  </form>
                )}
                <form action={`/api/admin/verify`} method="POST" style={{ display: "inline" }}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="action" value="approve" />
                  <input type="hidden" name="redirect_to" value="/admin/verification" />
                  {gaps.length > 0 && <input type="hidden" name="allow_incomplete" value="1" />}
                  <button type="submit" title={gaps.length > 0 ? `Approve anyway despite missing ${gapLabel}` : undefined}
                    style={{ background: "#10B981", border: "none", color: "#fff", fontSize: 12, fontWeight: 600, padding: "8px 16px", borderRadius: 6, cursor: "pointer" }}>
                    {gaps.length > 0 ? "✓ Approve anyway" : "✓ Approve"}
                  </button>
                </form>
              </div>
            </div>

            <div style={{ ...S.cardBody, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
              {/* Bio */}
              <div>
                <div style={S.label}>Bio</div>
                <div style={{ fontSize: 12, color: "#8CA0B5", lineHeight: 1.6 }}>{c.bio ?? <span style={{ color: "#526070" }}>Not provided</span>}</div>
              </div>

              {/* Details */}
              <div>
                <div style={S.label}>License &amp; experience</div>
                <div style={{ fontSize: 12, color: "#8CA0B5", marginBottom: 4 }}>
                  License: <span style={{ color: "#E8EDF3" }}>{c.license_number ?? "Not provided"}</span>
                </div>
                <div style={{ fontSize: 12, color: "#8CA0B5", marginBottom: 8 }}>
                  Council: <span style={{ color: "#E8EDF3" }}>{c.license_council ?? "Not provided"}</span>
                </div>
                <div style={{ fontSize: 12, color: "#8CA0B5", marginBottom: 12 }}>
                  Experience: <span style={{ color: "#E8EDF3" }}>{c.years_experience ? `${c.years_experience} years` : "Not provided"}</span>
                </div>
                <div style={S.label}>Fee</div>
                <div style={{ fontSize: 12, color: "#E8EDF3" }}>
                  {c.fee_amount ? `${c.fee_currency} ${c.fee_amount} / session` : "Not set"}
                </div>
              </div>

              {/* Tags + Credentials */}
              <div>
                <div style={S.label}>Languages &amp; specialties</div>
                <div style={{ marginBottom: 8 }}>
                  {(c.languages ?? []).map((l: string) => <span key={l} style={S.tag("rgba(46,139,154,0.15)", "#2E8B9A")}>{l}</span>)}
                </div>
                <div style={{ marginBottom: 12 }}>
                  {(c.specialties ?? []).slice(0, 4).map((s: string) => <span key={s} style={S.tag("#253347", "#8CA0B5")}>{s}</span>)}
                </div>
                <div style={S.label}>Credential files</div>
                {(c.clinician_credentials ?? []).length === 0
                  ? <div style={{ fontSize: 12, color: "#526070" }}>No files uploaded</div>
                  : (c.clinician_credentials as any[]).map((f: any, i: number) => (
                    <a key={i} href={f.file_url} target="_blank" rel="noreferrer"
                      style={{ display: "block", fontSize: 12, color: "#2E8B9A", textDecoration: "none", marginBottom: 4 }}>
                      📄 {f.file_type ?? `File ${i + 1}`} ↗
                    </a>
                  ))
                }
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </>
  );
}
