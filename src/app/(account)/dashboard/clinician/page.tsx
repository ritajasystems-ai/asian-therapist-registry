import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getClinicianInquiryStats, formatResponseTime } from "@/lib/inquiry-stats";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default async function ClinicianDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email) redirect("/login");

  const admin = getAdminSupabase();

  const { data: c } = await admin
    .from("clinicians")
    .select("id, full_name, slug, verification_status, subscription_tier, accepting_patients, rating, review_count, pause_reason, deleted_at")
    .eq("email", user.email)
    .single();

  // Signed in with no clinician record: the application was never finished, so resume it
  if (!c) redirect("/signup/clinician");
  if (c.deleted_at) redirect("/login");

  const { data: inquiries } = await admin
    .from("inquiries")
    .select("id, patient_name, topic, message, status, created_at")
    .eq("clinician_id", c.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const { data: reviews } = await admin
    .from("reviews")
    .select("id, patient_name, rating, body, created_at")
    .eq("clinician_id", c.id)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(3);

  const inqRows = inquiries ?? [];
  const revRows = reviews ?? [];
  const unread = inqRows.filter(r => r.status === "new").length;
  const stats = await getClinicianInquiryStats(c.id);

  const tierLabel = c.subscription_tier === "featured"
    ? "Featured"
    : c.subscription_tier === "professional"
    ? "Professional"
    : "Free";

  const profileSlug = c.slug ?? c.full_name?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="max-w-screen-lg mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl font-normal" style={{ color: "var(--text-primary)" }}>{c.full_name}</h1>
          <p className="text-sm mt-1 flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
            {c.verification_status === "verified" && (
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#ECFDF5", color: "#065F46" }}>✓ Verified</span>
            )}
            {c.verification_status === "pending" && (
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#FFFBEB", color: "#92400E" }}>Pending verification</span>
            )}
            {c.verification_status === "paused" && (
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#F1F5F9", color: "#475569" }}>Paused — hidden from search</span>
            )}
            {tierLabel} plan · {c.accepting_patients ? "Accepting patients" : "Not accepting"}
          </p>
        </div>
        <div className="flex gap-2">
          {profileSlug && (
            <Link href={`/therapists/${profileSlug}`} className="px-4 py-2 rounded-lg border text-sm no-underline" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>
              View profile
            </Link>
          )}
        </div>
      </div>

      {/* Stats row — platform-tracked engagement metrics */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Enquiries received", value: String(stats.received), change: unread > 0 ? `${unread} unread` : "All read" },
          {
            label: "Responded",
            value: `${stats.responded}`,
            change: stats.responseRate !== null ? `${stats.responseRate}% response rate` : "No enquiries yet",
          },
          {
            label: "Awaiting reply",
            value: String(stats.notResponded),
            change: stats.notResponded > 0 ? "Patients are waiting" : "Nothing pending",
          },
          {
            label: "Response time",
            value: stats.medianResponseHours !== null ? formatResponseTime(stats.medianResponseHours).replace("~", "") : "—",
            change: stats.medianResponseHours !== null
              ? (stats.medianResponseHours < 48 ? "median — shown on your public profile when under 48h" : "median — only fast replies are shown publicly")
              : "reply to your first enquiry",
          },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>{s.label}</div>
            <div className="font-serif text-2xl mb-0.5" style={{ color: "var(--text-primary)" }}>{s.value}</div>
            <div className="text-xs" style={{ color: "var(--teal-500)" }}>{s.change}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 flex flex-col gap-5">

          {/* Enquiries */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-lg font-normal" style={{ color: "var(--text-primary)" }}>Recent enquiries</h2>
              {unread > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ background: "var(--saffron)" }}>{unread} new</span>
              )}
            </div>
            {inqRows.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>No inquiries yet — they&apos;ll appear here when patients message you.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {inqRows.map((e) => (
                  <Link key={e.id} href={`/dashboard/clinician/inquiries/${e.id}`} className="no-underline" style={{ display: "block" }}>
                    <div className="flex items-start gap-3 p-3 rounded-xl" style={{ background: e.status === "new" ? "var(--teal-50)" : "transparent", border: `1px solid ${e.status === "new" ? "var(--teal-200)" : "var(--border)"}` }}>
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium shrink-0" style={{ background: "var(--teal-200)", color: "var(--on-accent-soft)" }}>
                        {(e.patient_name ?? "?")[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{e.patient_name ?? "Patient"}</span>
                          <span className="text-xs" style={{ color: "var(--text-muted)" }}>{timeAgo(e.created_at)}</span>
                          {e.status === "new" && <span className="w-2 h-2 rounded-full ml-auto" style={{ background: "var(--saffron)" }} />}
                        </div>
                        <p className="text-xs leading-relaxed truncate" style={{ color: "var(--text-secondary)" }}>{e.message}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <Link href="/dashboard/clinician/inquiries" className="text-xs mt-3 inline-block" style={{ color: "var(--teal-500)" }}>
              View all inquiries →
            </Link>
          </div>

          {/* Recent reviews */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h2 className="font-serif text-lg font-normal mb-4" style={{ color: "var(--text-primary)" }}>Recent reviews</h2>
            {revRows.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>No published reviews yet.</p>
            ) : (
              <div className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
                {revRows.map((r) => (
                  <div key={r.id} className="py-3">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs" style={{ background: "var(--teal-200)", color: "var(--on-accent-soft)" }}>
                        {(r.patient_name ?? "?")[0].toUpperCase()}
                      </div>
                      <span className="text-xs" style={{ color: "var(--saffron)" }}>{"★".repeat(r.rating ?? 5)}</span>
                      <span className="text-xs ml-auto" style={{ color: "var(--text-muted)" }}>
                        {new Date(r.created_at).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{r.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-3" style={{ color: "var(--text-primary)" }}>Current plan</h3>
            <div className="text-sm font-medium mb-1" style={{ color: "var(--teal-500)" }}>{tierLabel}</div>
            <div className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>Free forever — no listing fees, no commissions</div>
            {/* Upgrade CTA hidden while paid tiers are shelved (free-forever launch) */}
            {c.subscription_tier === "never" && (
              <Link href="/pricing" className="block w-full text-center text-xs py-2 rounded-lg no-underline" style={{ background: "var(--saffron)", color: "white" }}>
                Upgrade plan →
              </Link>
            )}
          </div>

          {c.verification_status === "pending" && (
            <div className="rounded-2xl border p-5" style={{ background: "rgba(254,243,199,0.15)", borderColor: "rgba(253,230,138,0.4)" }}>
              <h3 className="font-serif text-base font-normal mb-2" style={{ color: "var(--text-primary)" }}>Verification pending</h3>
              <p className="text-xs mb-3" style={{ color: "var(--text-secondary)" }}>Submit your license number to go live. Our team reviews within 1–2 business days.</p>
              <Link href="/verify-credentials" className="block w-full text-center text-xs py-2 rounded-lg no-underline" style={{ background: "#E8A04A", color: "white" }}>
                Verify now →
              </Link>
            </div>
          )}

          {c.verification_status === "paused" && (
            <div className="rounded-2xl border p-5" style={{ background: "rgba(148,163,184,0.1)", borderColor: "rgba(148,163,184,0.35)" }}>
              <h3 className="font-serif text-base font-normal mb-2" style={{ color: "var(--text-primary)" }}>Profile paused</h3>
              <p className="text-xs mb-3" style={{ color: "var(--text-secondary)" }}>
                Your listing is hidden from patient search.
                {c.pause_reason ? ` Reason: ${c.pause_reason}` : ""}
                {" "}Please complete your profile, then contact us to be reinstated.
              </p>
              <Link href="/dashboard/clinician/edit-profile" className="block w-full text-center text-xs py-2 rounded-lg no-underline" style={{ background: "#475569", color: "white" }}>
                Complete profile →
              </Link>
            </div>
          )}

          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-3" style={{ color: "var(--text-primary)" }}>Quick actions</h3>
            <div className="flex flex-col gap-2">
              {[
                { label: "Resource library", href: "/resources" },
                { label: "Edit profile", href: "/dashboard/clinician/edit-profile" },
                { label: "View inquiries", href: "/dashboard/clinician/inquiries" },
                { label: "View reviews", href: "/dashboard/clinician/reviews" },
                { label: "For clinicians guide", href: "/for-clinicians" },
              ].map((a) => (
                <Link key={a.label} href={a.href} className="text-left text-sm py-1.5 border-b last:border-0 no-underline block" style={{ borderColor: "var(--border)", color: "var(--teal-500)" }}>
                  {a.label} →
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
