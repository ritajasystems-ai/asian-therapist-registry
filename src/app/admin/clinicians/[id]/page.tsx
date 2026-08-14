import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "./DeleteButton";

export const revalidate = 0;

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px", display: "flex", alignItems: "center", gap: 12 } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 16 },
  cardHead: { padding: "14px 18px", borderBottom: "1px solid #2E4055" },
  cardBody: { padding: "18px" },
  label: { fontSize: 10, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" as const, color: "#526070", marginBottom: 6, display: "block" } as React.CSSProperties,
  val: { fontSize: 13, color: "#E8EDF3" } as React.CSSProperties,
  row: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginBottom: 16 },
  select: { background: "#253347", border: "1px solid #2E4055", color: "#E8EDF3", borderRadius: 6, padding: "7px 10px", fontSize: 13, width: "100%" },
  btn: (bg: string, color: string) => ({ background: bg, border: "none", color, fontSize: 12, fontWeight: 600, padding: "8px 16px", borderRadius: 6, cursor: "pointer" }),
};

export default async function ClinicianDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { error } = await searchParams;
  const sb = getAdminSupabase();

  const { data: c } = await sb.from("clinicians")
    .select("*, clinician_credentials(file_url, file_type, uploaded_at)")
    .eq("id", id)
    .single();

  if (!c) notFound();

  const name = c.full_name || c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  const missingBio = !c.bio || !c.bio.trim();
  const missingSpecs = !c.specialties || c.specialties.length === 0;
  const missingCountry = !c.serve_global && (!c.countries_served || c.countries_served.length === 0);
  const isIncomplete = missingBio || missingSpecs || missingCountry;

  return (
    <>
      <div style={S.topbar}>
        <Link href="/admin/clinicians" style={{ color: "#526070", textDecoration: "none", fontSize: 13 }}>← Clinicians</Link>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>{name}</div>
        {c.verification_status === "verified" ? (
          <Link href={`/therapists/${c.slug}`} target="_blank" style={{ marginLeft: "auto", fontSize: 12, color: "#2E8B9A", textDecoration: "none" }}>View public profile ↗</Link>
        ) : (
          <span style={{ marginLeft: "auto", fontSize: 12, color: "#526070" }} title="Not public until verified">Not public yet</span>
        )}
        <DeleteButton id={c.id} />
      </div>

      <div style={S.content}>
        {error === "incomplete_profile" && (
          <div style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.35)", borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#F43F5E" }}>
            Can&apos;t approve — this profile is missing {[missingBio && "bio", missingSpecs && "specialties", missingCountry && "country/region"].filter(Boolean).join(", ")}.
            Use &quot;Request more details&quot; below, or reject/pause instead.
          </div>
        )}

        {isIncomplete && (
          <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#F59E0B" }}>
            ⚠ Incomplete profile — missing {[missingBio && "bio", missingSpecs && "specialties", missingCountry && "country/region"].filter(Boolean).join(", ")}. This cannot be published until filled in.
          </div>
        )}

        {/* STATUS & TIER ACTIONS */}
        <div style={S.card}>
          <div style={S.cardHead}><span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Status &amp; Plan</span></div>
          <div style={S.cardBody}>
            <form action="/api/admin/clinician-update" method="POST">
              <input type="hidden" name="id" value={c.id} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 16, alignItems: "end" }}>
                <div>
                  <label style={S.label}>Verification status</label>
                  <select name="verification_status" defaultValue={c.verification_status} style={S.select}>
                    <option value="pending">Pending</option>
                    <option value="verified">Verified</option>
                    <option value="paused">Paused</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label style={S.label}>Subscription tier</label>
                  <select name="subscription_tier" defaultValue={c.subscription_tier} style={S.select}>
                    <option value="free">Free</option>
                    <option value="professional">Professional</option>
                    <option value="featured">Featured</option>
                  </select>
                </div>
                <button type="submit" style={S.btn("#2E8B9A", "#fff")}>Save changes</button>
              </div>
            </form>

            <div style={{ borderTop: "1px solid #2E4055", marginTop: 18, paddingTop: 18, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div>
                <label style={S.label}>Pause with reason</label>
                <form action="/api/admin/verify" method="POST">
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="action" value="pause" />
                  <input type="hidden" name="redirect_to" value={`/admin/clinicians/${c.id}`} />
                  <textarea
                    name="reason"
                    defaultValue={c.pause_reason ?? ""}
                    placeholder="Why is this listing being paused? This will be emailed to the clinician and hides them from search."
                    rows={3}
                    style={{ ...S.select, width: "100%", resize: "vertical", fontFamily: "inherit", marginBottom: 10 }}
                  />
                  <button type="submit" style={S.btn("rgba(245,158,11,0.15)", "#F59E0B")}>Pause &amp; notify clinician</button>
                </form>
                {c.verification_status === "paused" && c.pause_reason && (
                  <div style={{ fontSize: 12, color: "#8CA0B5", marginTop: 10 }}>
                    Pause reason: <span style={{ color: "#E8EDF3" }}>{c.pause_reason}</span>
                  </div>
                )}
              </div>

              <div>
                <label style={S.label}>Reject with reason</label>
                <form action="/api/admin/verify" method="POST">
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="action" value="reject" />
                  <input type="hidden" name="redirect_to" value={`/admin/clinicians/${c.id}`} />
                  <textarea
                    name="reason"
                    defaultValue={c.rejection_reason ?? ""}
                    placeholder="Why is this application being rejected? This will be emailed to the clinician."
                    rows={3}
                    style={{ ...S.select, width: "100%", resize: "vertical", fontFamily: "inherit", marginBottom: 10 }}
                  />
                  <button type="submit" style={S.btn("rgba(244,63,94,0.15)", "#F43F5E")}>Reject &amp; notify clinician</button>
                </form>
                {c.verification_status === "rejected" && c.rejection_reason && (
                  <div style={{ fontSize: 12, color: "#8CA0B5", marginTop: 10 }}>
                    Rejection reason: <span style={{ color: "#E8EDF3" }}>{c.rejection_reason}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* CONTACT INFO */}
        <div style={S.card}>
          <div style={S.cardHead}><span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Contact</span></div>
          <div style={S.cardBody}>
            <div style={S.row}>
              <div><span style={S.label}>Account email</span><span style={S.val}>{c.email ?? "—"}</span></div>
              <div><span style={S.label}>Public contact email</span><span style={S.val}>{c.contact_email ?? "—"}</span></div>
              <div><span style={S.label}>Phone</span><span style={S.val}>{c.contact_phone ?? "—"}</span></div>
            </div>
            <div style={S.row}>
              <div><span style={S.label}>WhatsApp</span><span style={S.val}>{c.contact_whatsapp ?? "—"}</span></div>
              <div><span style={S.label}>Countries served</span><span style={S.val}>{(c.countries_served ?? []).length ? c.countries_served.join(", ") : "—"}</span></div>
              <div><span style={S.label}>Applied</span><span style={S.val}>{c.created_at ? new Date(c.created_at).toLocaleString() : "—"}</span></div>
            </div>
            <div style={S.row}>
              <div><span style={S.label}>Signup IP</span><span style={{ ...S.val, fontFamily: "ui-monospace, monospace" }}>{c.signup_ip ?? "— (signed up before IP tracking)"}</span></div>
              <div><span style={S.label}>IP-detected country</span><span style={S.val}>{c.signup_country ?? "—"}</span></div>
              <div />
            </div>

            <div style={{ borderTop: "1px solid #2E4055", marginTop: 18, paddingTop: 18 }}>
              <label style={S.label}>Request more details from clinician</label>
              <form action="/api/admin/request-details" method="POST">
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="redirect_to" value={`/admin/clinicians/${c.id}`} />
                <textarea
                  name="message"
                  placeholder="e.g. Please upload a clearer copy of your license and confirm your practicing city."
                  rows={3}
                  style={{ ...S.select, width: "100%", resize: "vertical", fontFamily: "inherit", marginBottom: 10 }}
                />
                <button type="submit" style={S.btn("#2E8B9A", "#fff")}>Send message</button>
              </form>
            </div>
          </div>
        </div>

        {/* PROFILE INFO */}
        <div style={S.card}>
          <div style={S.cardHead}><span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Profile details</span></div>
          <div style={S.cardBody}>
            <div style={S.row}>
              <div><span style={S.label}>Type</span><span style={S.val}>{c.clinician_type}</span></div>
              <div><span style={S.label}>Location</span><span style={S.val}>{[c.city, c.country].filter(Boolean).join(", ")}</span></div>
              <div><span style={S.label}>Experience</span><span style={S.val}>{c.years_experience ? `${c.years_experience} yrs` : "—"}</span></div>
            </div>
            <div style={S.row}>
              <div><span style={S.label}>License</span><span style={S.val}>{c.license_number ?? "—"}</span></div>
              <div><span style={S.label}>Fee</span><span style={S.val}>{c.fee_amount ? `${c.fee_currency} ${c.fee_amount}` : "—"}</span></div>
              <div><span style={S.label}>Accepting patients</span><span style={S.val}>{c.accepting_patients ? "Yes" : "No"}</span></div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <span style={S.label}>Bio</span>
              <div style={{ fontSize: 13, color: "#8CA0B5", lineHeight: 1.7 }}>{c.bio ?? "—"}</div>
            </div>
            <div style={S.row}>
              <div>
                <span style={S.label}>Languages</span>
                <div>{(c.languages ?? []).map((l: string) => <span key={l} style={{ fontSize: 11, padding: "2px 7px", borderRadius: 12, background: "rgba(46,139,154,0.15)", color: "#2E8B9A", marginRight: 4, marginBottom: 4, display: "inline-block" }}>{l}</span>)}</div>
              </div>
              <div>
                <span style={S.label}>Specialties</span>
                <div>{(c.specialties ?? []).map((s: string) => <span key={s} style={{ fontSize: 11, padding: "2px 7px", borderRadius: 12, background: "#253347", color: "#8CA0B5", marginRight: 4, marginBottom: 4, display: "inline-block" }}>{s}</span>)}</div>
              </div>
              <div>
                <span style={S.label}>Session formats</span>
                <div>{(c.session_formats ?? []).map((f: string) => <span key={f} style={{ fontSize: 11, padding: "2px 7px", borderRadius: 12, background: "#253347", color: "#8CA0B5", marginRight: 4, marginBottom: 4, display: "inline-block" }}>{f}</span>)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* CREDENTIALS */}
        <div style={S.card}>
          <div style={S.cardHead}><span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Uploaded credentials</span></div>
          <div style={S.cardBody}>
            {(c.clinician_credentials ?? []).length === 0
              ? <div style={{ fontSize: 13, color: "#526070" }}>No files uploaded</div>
              : (c.clinician_credentials as any[]).map((f: any, i: number) => (
                <a key={i} href={f.file_url} target="_blank" rel="noreferrer"
                  style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#2E8B9A", textDecoration: "none", marginBottom: 8 }}>
                  📄 {f.file_type ?? `Document ${i + 1}`}
                  <span style={{ fontSize: 11, color: "#526070" }}>· Uploaded {new Date(f.uploaded_at).toLocaleDateString()}</span>
                  <span style={{ fontSize: 11 }}>↗</span>
                </a>
              ))
            }
          </div>
        </div>
      </div>
    </>
  );
}
