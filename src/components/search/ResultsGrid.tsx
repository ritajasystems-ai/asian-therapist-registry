import Link from "next/link";

type DbClinician = {
  id: string;
  slug: string;
  full_name: string | null;
  photo_url: string | null;
  clinician_type: string;
  bio: string | null;
  city: string | null;
  country: string;
  ethnicity: string[];
  languages: string[];
  specialties: string[];
  session_formats: string[];
  fee_amount: number | null;
  fee_currency: string;
  accepting_patients: boolean;
  subscription_tier: string;
  verification_status: string;
  rating: number | null;
  review_count: number | null;
  years_experience: number | null;
};

const MOCK = [
  { initials: "RP", name: "Dr. Riya Pradhan", title: "Clinical Psychologist · Kathmandu, Nepal & Online", ethnicity: "Nepali", langs: ["नेपाली","English"], specs: ["Anxiety","Cultural identity","Trauma"], fee: "NPR 1,800", rating: 4.9, reviews: 38, accepting: true, next: "Thu 3pm", featured: true, verified: true, slug: "dr-riya-pradhan" },
  { initials: "SA", name: "Dr. Sunita Acharya", title: "Psychiatrist · London, UK & Online", ethnicity: "South Asian", langs: ["Hindi","English"], specs: ["Depression","Immigration stress"], fee: "GBP 80", rating: 4.7, reviews: 21, accepting: true, next: "Mon 10am", featured: false, verified: true, slug: "dr-sunita-acharya" },
  { initials: "KL", name: "Kevin Lim, MSc", title: "Counselling Psychologist · Sydney, AU & Online", ethnicity: "East Asian", langs: ["Mandarin","English"], specs: ["ADHD","Anxiety","Couples"], fee: "AUD 130", rating: 4.8, reviews: 55, accepting: false, next: "2 weeks", featured: false, verified: true, slug: "kevin-lim-msc" },
  { initials: "NR", name: "Nadia Rahman, MPhil", title: "Clinical Counsellor · Dhaka, Bangladesh & Online", ethnicity: "South Asian", langs: ["Bengali","English"], specs: ["Family therapy","Women's issues"], fee: "BDT 1,500", rating: 4.5, reviews: 12, accepting: true, next: "Fri 2pm", featured: false, verified: false, slug: "nadia-rahman-mphil" },
];

function avatarUrl(photoUrl: string | null | undefined, name: string | null, slug: string) {
  if (photoUrl) return photoUrl;
  const n = encodeURIComponent((name ?? slug).replace(/^Dr\.?\s*/i, "").trim());
  return `https://ui-avatars.com/api/?name=${n}&background=1B4F5C&color=ffffff&size=200&bold=true&font-size=0.4&rounded=true&format=png`;
}

function feeLabel(c: DbClinician) {
  if (!c.fee_amount) return "Contact for fee";
  return `${c.fee_currency} ${c.fee_amount.toLocaleString()} / session`;
}

function locationLabel(c: DbClinician) {
  const typeLabel = c.clinician_type.charAt(0).toUpperCase() + c.clinician_type.slice(1);
  const loc = [c.city, c.country].filter(Boolean).join(", ");
  const online = c.session_formats?.includes("online") ? "& Online" : "";
  return `${typeLabel} · ${loc} ${online}`.trim();
}

export default function ResultsGrid({ dbClinicians }: { dbClinicians: DbClinician[] | null }) {
  if (dbClinicians && dbClinicians.length > 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            <strong style={{ color: "var(--text-primary)" }}>{dbClinicians.length}</strong> therapists found
          </p>
          <select className="border rounded-lg px-3 py-1.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-secondary)" }}>
            <option>Best match</option>
            <option>Highest rated</option>
            <option>Fee: low to high</option>
          </select>
        </div>
        <div className="flex flex-col gap-4">
          {dbClinicians.map((c) => (
            <div key={c.id} className="rounded-2xl border transition-shadow hover:shadow-md"
              style={{
                background: "var(--surface)",
                borderColor: c.subscription_tier === "featured" ? "var(--saffron)" : "var(--border)",
                borderLeft: c.subscription_tier === "featured" ? "4px solid var(--saffron)" : undefined,
              }}>
              <div className="p-5 grid gap-4" style={{ gridTemplateColumns: "72px 1fr auto" }}>
                <div className="relative">
                  <img src={avatarUrl(c.photo_url, c.full_name, c.slug)} alt={c.full_name ?? c.slug}
                    className="w-16 h-16 rounded-full object-cover" />
                  {c.verification_status === "verified" && (
                    <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-white" style={{ background: "var(--teal-500)", borderColor: "var(--surface)", fontSize: 10 }}>✓</div>
                  )}
                </div>
                <div>
                  {c.subscription_tier === "featured" && <div className="text-xs font-medium tracking-wider uppercase mb-1" style={{ color: "var(--saffron)" }}>⭐ Featured</div>}
                  <div className="font-serif text-lg mb-0.5" style={{ color: "var(--text-primary)" }}>{c.full_name ?? c.slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}</div>
                  <div className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>{locationLabel(c)}</div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {c.ethnicity?.slice(0,2).map((e) => <span key={e} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--saffron-light)", color: "#7A4F0A" }}>{e}</span>)}
                    {c.languages?.slice(0,3).map((l) => <span key={l} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#EEF2FF", color: "#3730A3" }}>{l}</span>)}
                    {c.specialties?.slice(0,3).map((s) => <span key={s} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--teal-50)", color: "var(--teal-700)" }}>{s}</span>)}
                  </div>
                  <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-muted)" }}>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.accepting_patients ? "#48BB78" : "#FC8181", display: "inline-block" }}></span>
                      {c.accepting_patients ? "Accepting patients" : "Limited availability"}
                    </span>
                    <span>{feeLabel(c)}</span>
                    {c.rating && c.rating > 0 && (
                      <span><span style={{ color: "var(--saffron)" }}>{"★".repeat(Math.round(c.rating))}</span> {c.rating} ({c.review_count ?? 0})</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2 items-end min-w-28">
                  <Link href={`/therapists/${c.slug}`}
                    className="w-full text-center text-sm font-medium text-white px-4 py-2 rounded-lg no-underline" style={{ background: "var(--teal-700)" }}>
                    View profile
                  </Link>
                  <button className="w-full text-center text-sm px-4 py-2 rounded-lg border" style={{ color: "var(--teal-700)", borderColor: "var(--teal-200)", background: "transparent" }}>
                    Message
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Fallback to mock data
  return (
    <div>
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
      <div className="flex flex-col gap-4">
        {MOCK.map((c) => (
          <div key={c.name} className="rounded-2xl border transition-shadow hover:shadow-md"
            style={{
              background: "var(--surface)",
              borderColor: c.featured ? "var(--saffron)" : "var(--border)",
              borderLeft: c.featured ? "4px solid var(--saffron)" : undefined,
            }}>
            <div className="p-5 grid gap-4" style={{ gridTemplateColumns: "72px 1fr auto" }}>
              <div className="relative">
                <div className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>
                  {c.initials}
                </div>
                {c.verified && (
                  <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-white" style={{ background: "var(--teal-500)", borderColor: "var(--surface)", fontSize: 10 }}>✓</div>
                )}
              </div>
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
                  <span><span style={{ color: "var(--saffron)" }}>{"★".repeat(Math.round(c.rating))}</span> {c.rating} ({c.reviews})</span>
                </div>
              </div>
              <div className="flex flex-col gap-2 items-end min-w-28">
                <Link href={`/therapists/${c.slug}`}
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
