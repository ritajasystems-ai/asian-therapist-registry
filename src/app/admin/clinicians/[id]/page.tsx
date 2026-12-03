import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteButton from "./DeleteButton";
import { getClinicianInquiryStats, formatResponseTime } from "@/lib/inquiry-stats";
import { getProfileGaps, profileGapLabels } from "@/lib/clinician-status";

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

// Flags obvious keyboard-mash / placeholder license numbers — not a real validity
// check (no license registry integration exists), just a visual heads-up so junk
// like "ghdgjccgtfh" doesn't sit unnoticed next to real license numbers.
function looksImplausible(value: string | null): boolean {
  if (!value) return false;
  const v = value.trim();
  if (v.length < 3) return true;
  const hasVowel = /[aeiouAEIOU0-9]/.test(v);
  const hasDigitOrSpace = /[\d\s\-/]/.test(v);
  // Real license numbers are almost always digits, or letters+digits, or have
  // separators. A long run of consonant-only letters with no digits/spaces is
  // the pattern random typing produces.
  return !hasVowel && !hasDigitOrSpace && v.length >= 5;
}

const TIER_LABEL: Record<string, string> = { free: "Free", professional: "Professional", featured: "Featured" };

function actionLabel(action: string): string {
  return action
    .replace(/^clinician_/, "")
    .replace(/_/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export default async function ClinicianDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const { error, ok } = await searchParams;
  const sb = getAdminSupabase();

  const { data: c } = await sb.from("clinicians")
    .select("*, clinician_credentials(file_url, file_type, uploaded_at)")
    .eq("id", id)
    .single();

  if (!c) notFound();

  const { data: subscriptionHistory } = await sb
    .from("subscriptions")
    .select("tier, currency, amount, active, starts_at, ends_at")
    .eq("clinician_id", id)
    .order("starts_at", { ascending: false });

  const { data: statusHistory } = await sb
    .from("audit_log")
    .select("admin_email, action, payload, created_at")
    .eq("target_id", id)
    .order("created_at", { ascending: false })
    .limit(20);

  const name = c.full_name || c.slug.split("-").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

  const profileGaps = getProfileGaps(c);
  const gapLabel = profileGapLabels(profileGaps);
  const profileIncomplete = profileGaps.length > 0;

  const licenseFlagged = looksImplausible(c.license_number);
  const inquiryStats = await getClinicianInquiryStats(c.id);

  // Separate query so a not-yet-migrated column can never break this page
  let detailsRequestedAt: string | null = null;
  try {
    const { data: dr } = await sb.from("clinicians").select("details_requested_at").eq("id", c.id).single();
    detailsRequestedAt = (dr as { details_requested_at?: string | null } | null)?.details_requested_at ?? null;
  } catch { /* pre-migration */ }

  return (
    <>
      <div style={S.topbar}>
        <Link href="/admin/clinicians" style={{ color: "#526070", textDecoration: "none", fontSize: 13 }}>← Clinicians</Link>
        {c.photo_url ? (
          <img src={c.photo_url} alt="" style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover", border: "1px solid #2E4055" }} />
        ) : (
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#253347", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#526070" }}>
            {name.charAt(0).toUpperCase()}
          </div>
        )}
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>{name}</div>
        {c.verification_status === "verified" ? (
          <Link href={`/therapists/${c.slug}`} target="_blank" style={{ marginLeft: "auto", fontSize: 12, color: "#2E8B9A", textDecoration: "none" }}>View public profile ↗</Link>
        ) : (
          <span style={{ marginLeft: "auto", fontSize: 12, color: "#526070" }} title="Not public until verified">Not public yet</span>
        )}
        <DeleteButton id={c.id} />
      </div>

      <div style={S.content}>
        {detailsRequestedAt && (
          <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.35)", borderRadius: 8, padding: "10px 16px", marginBottom: 16, fontSize: 13, color: "#F59E0B" }}>
            📨 Details requested on {new Date(detailsRequestedAt).toLocaleDateString("en-GB", { dateStyle: "medium" })} — awaiting the clinician&apos;s response. Clears automatically when they resubmit credentials or you change their status.
          </div>
        )}
        {/* Platform-tracked engagement metrics */}
        <div style={{ display: "flex", gap: 20, flexWrap: "wrap", background: "#1A2634", border: "1px solid #2E4055", borderRadius: 10, padding: "12px 18px", marginBottom: 16, fontSize: 13, color: "#9FB0C3" }}>
          <span>📥 Enquiries: <strong style={{ color: "#E8EDF3" }}>{inquiryStats.received}</strong></span>
          <span>✅ Responded: <strong style={{ color: "#E8EDF3" }}>{inquiryStats.responded}</strong>{inquiryStats.responseRate !== null ? ` (${inquiryStats.responseRate}%)` : ""}</span>
          <span>⏳ Awaiting reply: <strong style={{ color: inquiryStats.notResponded > 0 ? "#F59E0B" : "#E8EDF3" }}>{inquiryStats.notResponded}</strong></span>
          <span>⚡ Median response: <strong style={{ color: "#E8EDF3" }}>{inquiryStats.medianResponseHours !== null ? formatResponseTime(inquiryStats.medianResponseHours) : "—"}</strong></span>
        </div>
        {ok === "preapproved" && (
          <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.35)", borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#10B981" }}>
            Credentials pre-approved. Profile stays private until required details are complete — then it publishes automatically.
          </div>
        )}

        {error === "incomplete_profile" && (
          <div style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.35)", borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#F43F5E" }}>
            Can&apos;t approve yet — this profile is missing {gapLabel}.
            Tick &quot;Allow incomplete&quot; below to publish now, or use &quot;Publish when complete&quot; / &quot;Request more details&quot;.
          </div>
        )}

        {profileIncomplete && (
          <div style={{ background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.3)", borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#F59E0B" }}>
            ⚠ Incomplete profile — missing {gapLabel}. Admin can still approve with override, or pre-approve so it publishes the moment details are added.
          </div>
        )}

        {licenseFlagged && (
          <div style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.35)", borderRadius: 8, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "#F43F5E" }}>
            ⚠ License number &quot;{c.license_number}&quot; looks like a placeholder or random text, not a real license — verify carefully before approving.
          </div>
        )}

        {/* LICENSE & CREDENTIALS — moved up, this is the primary signal for junk vs real */}
        <div style={S.card}>
          <div style={S.cardHead}><span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>License &amp; Credentials</span></div>
          <div style={S.cardBody}>
            <div style={S.row}>
              <div>
                <span style={S.label}>License number</span>
                <span style={{ ...S.val, color: licenseFlagged ? "#F43F5E" : S.val.color }}>
                  {c.license_number ?? "—"} {licenseFlagged && "⚠"}
                </span>
              </div>
              <div><span style={S.label}>Issuing council</span><span style={S.val}>{c.license_council ?? "—"}</span></div>
              <div><span style={S.label}>Experience</span><span style={S.val}>{c.years_experience ? `${c.years_experience} yrs` : "—"}</span></div>
            </div>
            <div>
              <span style={S.label}>Uploaded documents</span>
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
              {profileIncomplete && (
                <label style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 14, fontSize: 12, color: "#E8EDF3", cursor: "pointer" }}>
                  <input type="checkbox" name="allow_incomplete" value="1" style={{ marginTop: 2 }} />
                  <span>
                    Allow incomplete — publish/verify even while missing {gapLabel}.
                    Prefer &quot;Publish when complete&quot; below if you only want credentials approved for now.
                  </span>
                </label>
              )}
            </form>

            {profileIncomplete && c.verification_status === "pending" && (
              <form action="/api/admin/verify" method="POST" style={{ marginTop: 14 }}>
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="action" value="preapprove" />
                <input type="hidden" name="redirect_to" value={`/admin/clinicians/${c.id}`} />
                <button type="submit" style={S.btn("rgba(16,185,129,0.15)", "#10B981")}>
                  Publish when complete (pre-approve credentials)
                </button>
              </form>
            )}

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

            {statusHistory && statusHistory.length > 0 && (
              <div style={{ borderTop: "1px solid #2E4055", marginTop: 18, paddingTop: 14 }}>
                <span style={S.label}>Status history</span>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
                  {statusHistory.map((h: any, i: number) => (
                    <div key={i} style={{ fontSize: 12, color: "#8CA0B5", display: "flex", gap: 10 }}>
                      <span style={{ color: "#526070", fontFamily: "ui-monospace, monospace", fontSize: 11, minWidth: 130 }}>
                        {new Date(h.created_at).toLocaleString()}
                      </span>
                      <span style={{ color: "#E8EDF3" }}>{actionLabel(h.action)}</span>
                      <span style={{ color: "#526070" }}>by {h.admin_email}</span>
                      {h.payload?.reason && <span>— &ldquo;{h.payload.reason}&rdquo;</span>}
                      {h.payload?.from && h.payload?.to && <span>— {h.payload.from} → {h.payload.to}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BILLING */}
        <div style={S.card}>
          <div style={S.cardHead}><span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Billing</span></div>
          <div style={S.cardBody}>
            <div style={S.row}>
              <div><span style={S.label}>Current tier</span><span style={S.val}>{TIER_LABEL[c.subscription_tier] ?? c.subscription_tier}</span></div>
              <div><span style={S.label}>Promo code used</span><span style={S.val}>{c.promo_code_used ?? "—"}</span></div>
              <div><span style={S.label}>Promo grant expires</span><span style={S.val}>{c.promo_granted_until ? new Date(c.promo_granted_until).toLocaleDateString() : "—"}</span></div>
            </div>
            <div style={{ borderTop: "1px solid #2E4055", marginTop: 4, paddingTop: 14 }}>
              <span style={S.label}>Subscription history</span>
              {!subscriptionHistory || subscriptionHistory.length === 0 ? (
                <div style={{ fontSize: 12, color: "#526070", marginTop: 4 }}>No recorded tier changes yet — history starts from the next tier change.</div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
                  {subscriptionHistory.map((s: any, i: number) => (
                    <div key={i} style={{ fontSize: 12, color: "#8CA0B5", display: "flex", gap: 10, alignItems: "center" }}>
                      <span style={{ color: s.active ? "#10B981" : "#526070", fontWeight: 600 }}>{TIER_LABEL[s.tier] ?? s.tier}</span>
                      <span>{s.currency} {s.amount ?? 0}</span>
                      <span style={{ color: "#526070", fontFamily: "ui-monospace, monospace", fontSize: 11 }}>
                        {new Date(s.starts_at).toLocaleDateString()} → {s.ends_at ? new Date(s.ends_at).toLocaleDateString() : "active"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CONTACT INFO */}
        <div style={S.card}>
          <div style={S.cardHead}><span style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Contact</span></div>
          <div style={S.cardBody}>
            {c.photo_url && (
              <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
                <img src={c.photo_url} alt="" style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", border: "1px solid #2E4055" }} />
                <a href={c.photo_url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: "#2E8B9A", textDecoration: "none" }}>Open full size ↗</a>
              </div>
            )}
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
            <div style={{ borderTop: "1px solid #2E4055", marginTop: 4, paddingTop: 14 }}>
              <span style={S.label}>Social &amp; professional links</span>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
                {!c.linkedin_url && !c.youtube_url && !c.tiktok_url && (
                  <span style={{ fontSize: 13, color: "#526070" }}>None provided</span>
                )}
                {c.linkedin_url && <a href={c.linkedin_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: "#2E8B9A", textDecoration: "none" }}>LinkedIn ↗</a>}
                {c.youtube_url && <a href={c.youtube_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: "#2E8B9A", textDecoration: "none" }}>YouTube ↗</a>}
                {c.tiktok_url && <a href={c.tiktok_url} target="_blank" rel="noreferrer" style={{ fontSize: 13, color: "#2E8B9A", textDecoration: "none" }}>TikTok ↗</a>}
              </div>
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
              <div><span style={S.label}>Fee</span><span style={S.val}>{c.fee_amount ? `${c.fee_currency} ${c.fee_amount}` : "—"}</span></div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <span style={S.label}>Accepting patients</span><span style={S.val}>{c.accepting_patients ? "Yes" : "No"}</span>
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
      </div>
    </>
  );
}
