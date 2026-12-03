import Link from "next/link";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  const sb = getAdminSupabase();
  const { count: unansweredInquiries } = await sb
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .is("replied_at", null)
    .neq("status", "closed");

  const { data: incompleteCandidates } = await sb
    .from("clinicians")
    .select("id, countries_served, serve_global, bio, specialties")
    .is("deleted_at", null)
    .not("verification_status", "in", "(rejected,paused)");
  const incompleteCount = (incompleteCandidates ?? []).filter((c: any) => {
    const missingCountry = !c.serve_global && (!c.countries_served || c.countries_served.length === 0);
    const missingBio = !c.bio || !c.bio.trim();
    const missingSpecs = !c.specialties || c.specialties.length === 0;
    return missingCountry || missingBio || missingSpecs;
  }).length;

  const { count: deletedCount } = await sb
    .from("clinicians")
    .select("id", { count: "exact", head: true })
    .not("deleted_at", "is", null);

  const navSections = [
    {
      label: "Overview",
      items: [
        { href: "/admin", icon: "◼", label: "Dashboard" },
      ],
    },
    {
      label: "Clinicians",
      items: [
        { href: "/admin/verification", icon: "✓", label: "Verification Queue" },
        { href: "/admin/clinicians", icon: "👤", label: "All Clinicians" },
        { href: "/admin/incomplete-profiles", icon: "⚠️", label: "Incomplete Profiles", badge: incompleteCount },
        { href: "/admin/clinicians/deleted", icon: "🗑️", label: "Deleted", badge: deletedCount ?? 0 },
      ],
    },
    {
      label: "Patients",
      items: [
        { href: "/admin/inquiries", icon: "📥", label: "Inquiries", badge: unansweredInquiries ?? 0 },
        { href: "/admin/waitlist", icon: "⏳", label: "Waitlist" },
        { href: "/admin/patients", icon: "🙍", label: "Patient Accounts" },
        { href: "/admin/reviews", icon: "🚩", label: "Review Moderation" },
      ],
    },
    {
      // Paid tiers are shelved (free-forever launch) — /admin/billing and
      // /admin/upgrade-requests still exist by URL but are hidden from nav.
      label: "Platform",
      items: [
        { href: "/admin/promotions", icon: "🎁", label: "Promotions" },
      ],
    },
    {
      label: "Insights",
      items: [
        { href: "/admin/analytics", icon: "📊", label: "Analytics" },
        { href: "/admin/analytics#enquiries", icon: "📈", label: "Enquiry growth" },
      ],
    },
    {
      label: "System",
      items: [
        { href: "/admin/audit", icon: "📋", label: "Audit Log" },
        { href: "/admin/email", icon: "✉️", label: "Email" },
        { href: "/admin/settings", icon: "⚙️", label: "Settings" },
      ],
    },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0F1623", color: "#E8EDF3", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <nav style={{ width: 220, minWidth: 220, background: "#1E2A3A", borderRight: "1px solid #2E4055", display: "flex", flexDirection: "column", position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
        {/* Brand */}
        <div style={{ padding: "18px 16px 14px", borderBottom: "1px solid #2E4055" }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#2E8B9A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🌏</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>AsianTherapist</div>
              <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: "#526070", marginTop: 1 }}>Admin Panel</div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <div style={{ flex: 1, padding: "8px 8px" }}>
          {navSections.map((section) => (
            <div key={section.label} style={{ marginBottom: 4 }}>
              <div style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#526070", padding: "12px 8px 6px" }}>
                {section.label}
              </div>
              {section.items.map((item) => (
                <Link key={item.href} href={item.href}
                  style={{ display: "flex", alignItems: "center", gap: 9, padding: "7px 8px", borderRadius: 6, color: "#8CA0B5", fontSize: 13, textDecoration: "none", marginBottom: 1 }}>
                  <span style={{ fontSize: 14, width: 18, textAlign: "center" }}>{item.icon}</span>
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {"badge" in item && (item.badge as number) > 0 && (
                    <span style={{ fontSize: 10, fontWeight: 700, background: "#F59E0B", color: "#fff", borderRadius: 10, padding: "1px 6px", lineHeight: "16px" }}>
                      {item.badge as number}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ padding: "12px 10px", borderTop: "1px solid #2E4055" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 8px" }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#2E8B9A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff" }}>
              {email[0].toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 500, color: "#E8EDF3", maxWidth: 130, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</div>
              <div style={{ fontSize: 10, color: "#526070" }}>Super admin</div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
}
