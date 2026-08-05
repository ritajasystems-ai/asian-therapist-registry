import Link from "next/link";

const stats = [
  { label: "Profile views", value: "142", change: "+12 this week" },
  { label: "Enquiries", value: "8", change: "+3 this week" },
  { label: "Avg rating", value: "4.9", change: "38 reviews" },
  { label: "Plan", value: "Professional", change: "NPR 999/mo" },
];
const recentEnquiries = [
  { initial: "A", name: "Anonymous patient", message: "Hi Dr. Pradhan, I am looking for support with anxiety and cultural identity issues. Are you accepting new patients?", time: "2h ago", read: false },
  { initial: "B", name: "Verified patient", message: "I would like to book an online session. Do you offer evening slots?", time: "1d ago", read: true },
];
const reviews = [
  { initial: "A", rating: 5, body: "Dr. Pradhan understood my situation without me having to over-explain the cultural context.", date: "July 2026" },
  { initial: "P", rating: 5, body: "She helped me build boundaries while still honouring my culture.", date: "June 2026" },
];

export default function ClinicianDashboard() {
  return (
    <div className="max-w-screen-lg mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl font-normal" style={{ color: "var(--text-primary)" }}>Dr. Riya Pradhan</h1>
          <p className="text-sm mt-1 flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#ECFDF5", color: "#065F46" }}>✓ Verified</span>
            Professional plan · Accepting patients
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/therapists/dr-riya-pradhan" className="px-4 py-2 rounded-lg border text-sm no-underline" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>View profile</Link>
          <button className="px-4 py-2 rounded-lg text-white text-sm" style={{ background: "var(--teal-700)" }}>Edit profile</button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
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
              <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ background: "var(--saffron)" }}>2 new</span>
            </div>
            <div className="flex flex-col gap-3">
              {recentEnquiries.map((e, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: e.read ? "transparent" : "var(--teal-50)", border: `1px solid ${e.read ? "var(--border)" : "var(--teal-200)"}` }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium shrink-0" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>{e.initial}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>{e.name}</span>
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>{e.time}</span>
                      {!e.read && <span className="w-2 h-2 rounded-full ml-auto" style={{ background: "var(--saffron)" }} />}
                    </div>
                    <p className="text-xs leading-relaxed truncate" style={{ color: "var(--text-secondary)" }}>{e.message}</p>
                  </div>
                  <button className="text-xs px-3 py-1.5 rounded-lg shrink-0" style={{ background: "var(--teal-700)", color: "white" }}>Reply</button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent reviews */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h2 className="font-serif text-lg font-normal mb-4" style={{ color: "var(--text-primary)" }}>Recent reviews</h2>
            <div className="flex flex-col divide-y" style={{ borderColor: "var(--border)" }}>
              {reviews.map((r, i) => (
                <div key={i} className="py-3">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>{r.initial}</div>
                    <span className="text-xs" style={{ color: "var(--saffron)" }}>{"★".repeat(r.rating)}</span>
                    <span className="text-xs ml-auto" style={{ color: "var(--text-muted)" }}>{r.date}</span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{r.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-4">
          {/* Plan */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-3" style={{ color: "var(--text-primary)" }}>Current plan</h3>
            <div className="text-sm font-medium mb-1" style={{ color: "var(--teal-700)" }}>Professional</div>
            <div className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>NPR 999 / month · Renews Aug 30</div>
            <Link href="/pricing" className="block w-full text-center text-xs py-2 rounded-lg no-underline" style={{ background: "var(--saffron)", color: "white" }}>
              Upgrade to Featured →
            </Link>
          </div>

          {/* Profile completeness */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-3" style={{ color: "var(--text-primary)" }}>Profile completeness</h3>
            <div className="flex items-center justify-between text-xs mb-2" style={{ color: "var(--text-muted)" }}>
              <span>80% complete</span><span style={{ color: "var(--teal-700)" }}>80/100</span>
            </div>
            <div className="h-2 rounded-full mb-4" style={{ background: "var(--border)" }}>
              <div className="h-2 rounded-full" style={{ background: "var(--teal-500)", width: "80%" }} />
            </div>
            <div className="flex flex-col gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
              <div className="flex items-center gap-2"><span style={{ color: "#48BB78" }}>✓</span> Photo uploaded</div>
              <div className="flex items-center gap-2"><span style={{ color: "#48BB78" }}>✓</span> Bio written</div>
              <div className="flex items-center gap-2"><span style={{ color: "#48BB78" }}>✓</span> Specialties added</div>
              <div className="flex items-center gap-2"><span style={{ color: "#FC8181" }}>○</span> Video intro missing</div>
              <div className="flex items-center gap-2"><span style={{ color: "#FC8181" }}>○</span> Availability not set</div>
            </div>
          </div>

          {/* Quick links */}
          <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <h3 className="font-serif text-base font-normal mb-3" style={{ color: "var(--text-primary)" }}>Quick actions</h3>
            <div className="flex flex-col gap-2">
              {["Edit profile","Manage availability","View public profile","Download leads report"].map((a) => (
                <button key={a} className="text-left text-sm py-1.5 border-b last:border-0" style={{ borderColor: "var(--border)", color: "var(--teal-500)" }}>{a} →</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
