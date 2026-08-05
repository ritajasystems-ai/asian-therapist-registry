import Link from "next/link";

const spotlights = [
  { initials: "RP", name: "Dr. Riya Pradhan", sub: "Kathmandu · Anxiety · Trauma" },
  { initials: "JC", name: "Jenny Chen, PsyD", sub: "Vancouver · ADHD · CBT" },
  { initials: "MK", name: "Dr. Meena Kumar", sub: "Dubai · Couples · Depression" },
];

const stats = [
  { num: "1,240", label: "Verified clinicians" },
  { num: "48", label: "Countries" },
  { num: "32", label: "Languages" },
  { num: "8,900", label: "Patients helped" },
];

export default function RightSidebar() {
  return (
    <aside className="flex flex-col gap-4">
      {/* Featured this week */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="px-4 py-3 border-b font-serif text-sm" style={{ borderColor: "var(--border)", color: "var(--text-primary)" }}>
          🌟 Featured this week
        </div>
        <div className="px-4 py-2">
          {spotlights.map((s, i) => (
            <div key={s.name} className="flex items-center gap-3 py-3" style={{ borderBottom: i < spotlights.length - 1 ? "1px solid var(--border)" : "none" }}>
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-serif text-sm shrink-0" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>
                {s.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>{s.name}</div>
                <div className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{s.sub}</div>
              </div>
              <button className="text-xs px-2.5 py-1 rounded-lg shrink-0" style={{ background: "var(--teal-50)", color: "var(--teal-700)" }}>View</button>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="px-4 py-3 border-b font-serif text-sm" style={{ borderColor: "var(--border)", color: "var(--text-primary)" }}>
          📊 Directory stats
        </div>
        <div className="p-4 grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: "var(--teal-50)" }}>
              <div className="font-serif text-xl tabular-nums" style={{ color: "var(--teal-700)" }}>{s.num}</div>
              <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Clinician promo */}
      <div className="rounded-2xl p-5 text-white" style={{ background: `linear-gradient(135deg, var(--teal-700), var(--teal-900))` }}>
        <h3 className="font-serif text-base font-normal mb-2">Are you a psychologist or psychiatrist?</h3>
        <p className="text-xs leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.7)" }}>
          List your practice on Asia&apos;s most trusted cultural mental health directory. Free to join.
        </p>
        <Link href="/signup/clinician" className="block w-full text-center text-sm font-medium text-white py-2.5 rounded-lg no-underline" style={{ background: "var(--saffron)" }}>
          List your practice →
        </Link>
      </div>
    </aside>
  );
}
