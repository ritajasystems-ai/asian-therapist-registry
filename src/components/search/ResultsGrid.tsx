import Link from "next/link";

const clinicians = [
  { initials: "RP", name: "Dr. Riya Pradhan", title: "Clinical Psychologist · Kathmandu, Nepal & Online", ethnicity: "Nepali", langs: ["नेपाली","English"], specs: ["Anxiety","Cultural identity","Trauma"], fee: "NPR 1,800", rating: 4.9, reviews: 38, accepting: true, next: "Thu 3pm", featured: true, verified: true },
  { initials: "SA", name: "Dr. Sunita Acharya", title: "Psychiatrist · London, UK & Online", ethnicity: "South Asian", langs: ["Hindi","English"], specs: ["Depression","Immigration stress"], fee: "GBP 80", rating: 4.7, reviews: 21, accepting: true, next: "Mon 10am", featured: false, verified: true },
  { initials: "KL", name: "Kevin Lim, MSc", title: "Counselling Psychologist · Sydney, AU & Online", ethnicity: "East Asian", langs: ["Mandarin","English"], specs: ["ADHD","Anxiety","Couples"], fee: "AUD 130", rating: 4.8, reviews: 55, accepting: false, next: "2 weeks", featured: false, verified: true },
  { initials: "NR", name: "Nadia Rahman, MPhil", title: "Clinical Counsellor · Dhaka, Bangladesh & Online", ethnicity: "South Asian", langs: ["Bengali","English"], specs: ["Family therapy","Women's issues"], fee: "BDT 1,500", rating: 4.5, reviews: 12, accepting: true, next: "Fri 2pm", featured: false, verified: false },
];

export default function ResultsGrid() {
  return (
    <div>
      {/* Results bar */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          <strong style={{ color: "var(--text-primary)" }}>247</strong> therapists match your search
        </p>
        <select className="border rounded-lg px-3 py-1.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-secondary)" }}>
          <option>Best match</option>
          <option>Highest rated</option>
          <option>Soonest available</option>
          <option>Fee: low to high</option>
        </select>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-4">
        {clinicians.map((c) => (
          <div key={c.name} className="rounded-2xl border transition-shadow hover:shadow-md"
            style={{
              background: "var(--surface)",
              borderColor: c.featured ? "var(--saffron)" : "var(--border)",
              borderLeft: c.featured ? "4px solid var(--saffron)" : undefined,
            }}>
            <div className="p-5 grid gap-4" style={{ gridTemplateColumns: "72px 1fr auto" }}>
              {/* Avatar */}
              <div className="relative">
                <div className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>
                  {c.initials}
                </div>
                {c.verified && (
                  <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-white" style={{ background: "var(--teal-500)", borderColor: "var(--surface)", fontSize: 10 }}>✓</div>
                )}
              </div>

              {/* Info */}
              <div>
                {c.featured && <div className="text-xs font-medium tracking-wider uppercase mb-1" style={{ color: "var(--saffron)" }}>⭐ Featured</div>}
                <div className="font-serif text-lg mb-0.5" style={{ color: "var(--text-primary)" }}>{c.name}</div>
                <div className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>{c.title}</div>
                <div className="flex flex-wrap gap-1 mb-2">
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--saffron-light)", color: "#7A4F0A" }}>{c.ethnicity}</span>
                  {c.langs.map((l) => <span key={l} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#EEF2FF", color: "#3730A3" }}>{l}</span>)}
                  {c.specs.map((s) => <span key={s} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--teal-50)", color: "var(--teal-700)" }}>{s}</span>)}
                </div>
                <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-muted)" }}>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.accepting ? "#48BB78" : "#FC8181", display: "inline-block" }}></span>
                    {c.accepting ? "Accepting patients" : "Limited availability"}
                  </span>
                  <span>{c.fee} / session</span>
                  <span><span style={{ color: "var(--saffron)" }}>{"★".repeat(Math.floor(c.rating))}</span> {c.rating} ({c.reviews})</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 items-end min-w-28">
                <Link href={`/therapists/${c.name.toLowerCase().replace(/[\s,\.]+/g,"-").replace(/[^a-z0-9-]/g,"")}`}
                  className="w-full text-center text-sm font-medium text-white px-4 py-2 rounded-lg no-underline" style={{ background: "var(--teal-700)" }}>
                  View profile
                </Link>
                <button className="w-full text-center text-sm px-4 py-2 rounded-lg border" style={{ color: "var(--teal-700)", borderColor: "var(--teal-200)", background: "transparent" }}>
                  Message
                </button>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Next: {c.next}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
