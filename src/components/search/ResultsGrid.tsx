"use client";
import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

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

function FilterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ethnicities = ["South Asian","East Asian","Southeast Asian","Central Asian","Diaspora"];
  const languages = ["Nepali","Hindi","Mandarin","Cantonese","Bengali","Urdu","Punjabi","Tamil","Telugu","Korean","Japanese","Tagalog","Vietnamese","Thai","Malay","Indonesian","Sinhala","Burmese","Farsi","Marathi"];
  const specialties = ["Anxiety & stress","Depression","Trauma & PTSD","Family & couples","ADHD","Immigration stress","Cultural identity"];

  if (!open) return null;
  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/50" onClick={onClose} />
      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl overflow-y-auto" style={{ background: "var(--surface)", maxHeight: "85vh" }}>
        <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <span className="font-medium text-sm" style={{ color: "var(--text-primary)" }}>Filter results</span>
          <button onClick={onClose} className="text-xl font-light" style={{ color: "var(--text-muted)" }}>✕</button>
        </div>

        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Clinician ethnicity</div>
          <div className="flex flex-wrap gap-2">
            {ethnicities.map((e) => (
              <button key={e} className="text-xs px-3 py-1.5 rounded-full border" style={{ background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)" }}>{e}</button>
            ))}
          </div>
        </div>

        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Language</div>
          <div className="flex flex-wrap gap-2">
            {languages.map((l) => (
              <button key={l} className="text-xs px-3 py-1.5 rounded-full border" style={{ background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)" }}>{l}</button>
            ))}
          </div>
        </div>

        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Specialty</div>
          <div className="flex flex-wrap gap-2">
            {specialties.map((s) => (
              <button key={s} className="text-xs px-3 py-1.5 rounded-full border" style={{ background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)" }}>{s}</button>
            ))}
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Session type</div>
          <div className="flex gap-3">
            {["Online video","In-person","Phone"].map((t) => (
              <label key={t} className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                <input type="checkbox" className="w-4 h-4" style={{ accentColor: "var(--teal-500)" }} />
                {t}
              </label>
            ))}
          </div>
        </div>

        <div className="px-5 pb-8 pt-2">
          <button onClick={onClose} className="w-full py-3 rounded-xl text-white font-medium text-sm" style={{ background: "var(--teal-700)" }}>
            Show results
          </button>
        </div>
      </div>
    </>
  );
}

export default function ResultsGrid({ dbClinicians, mobile }: { dbClinicians: DbClinician[] | null; mobile?: boolean }) {
  const [filterOpen, setFilterOpen] = useState(false);
  const searchParams = useSearchParams();
  const typeFilter = searchParams.get("type");
  const formatFilter = searchParams.get("format");
  const acceptingFilter = searchParams.get("accepting");

  const filteredClinicians = (dbClinicians ?? []).filter(c => {
    if (typeFilter && c.clinician_type !== typeFilter) return false;
    if (formatFilter === "online" && !c.session_formats?.includes("online")) return false;
    if (formatFilter === "in_person" && !c.session_formats?.includes("in-person") && !c.session_formats?.includes("in_person")) return false;
    if (acceptingFilter === "true" && !c.accepting_patients) return false;
    return true;
  });

  const header = (count: number | string) => (
    <div className="flex items-center justify-between mb-4 gap-3">
      <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
        <strong style={{ color: "var(--text-primary)" }}>{count}</strong> therapists found
      </p>
      <div className="flex items-center gap-2">
        {mobile && (
          <button
            onClick={() => setFilterOpen(true)}
            className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border"
            style={{ borderColor: "var(--border)", color: "var(--teal-700)", background: "var(--surface)" }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
            </svg>
            Filter
          </button>
        )}
        <select className="border rounded-lg px-3 py-1.5 text-sm outline-none" style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-secondary)" }}>
          <option>Best match</option>
          <option>Highest rated</option>
          <option>Fee: low to high</option>
        </select>
      </div>
    </div>
  );

  if (filteredClinicians.length > 0) {
    return (
      <div>
        {mobile && <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} />}
        {header(filteredClinicians.length)}
        <div className="flex flex-col gap-3">
          {filteredClinicians.map((c) => (
            <Link key={c.id} href={`/therapists/${c.slug}`} className="no-underline block">
              <div className="rounded-2xl border transition-shadow hover:shadow-md"
                style={{
                  background: "var(--surface)",
                  borderColor: c.subscription_tier === "featured" ? "var(--saffron)" : "var(--border)",
                  borderLeft: c.subscription_tier === "featured" ? "4px solid var(--saffron)" : undefined,
                }}>
                <div className="p-4 flex gap-3">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <img src={avatarUrl(c.photo_url, c.full_name, c.slug)} alt={c.full_name ?? c.slug}
                      className="w-14 h-14 rounded-full object-cover" />
                    {c.verification_status === "verified" && (
                      <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-white" style={{ background: "var(--teal-500)", borderColor: "var(--surface)", fontSize: 10 }}>✓</div>
                    )}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    {c.subscription_tier === "featured" && <div className="text-xs font-medium tracking-wider uppercase mb-0.5" style={{ color: "var(--saffron)" }}>⭐ Featured</div>}
                    <div className="font-serif text-base mb-0.5 truncate" style={{ color: "var(--text-primary)" }}>
                      {c.full_name ?? c.slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                    </div>
                    <div className="text-xs mb-2 truncate" style={{ color: "var(--text-muted)" }}>{locationLabel(c)}</div>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {c.ethnicity?.slice(0,1).map((e) => <span key={e} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(232,160,74,0.12)", color: "var(--text-primary)" }}>{e}</span>)}
                      {c.languages?.slice(0,2).map((l) => <span key={l} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(99,102,241,0.1)", color: "var(--text-primary)" }}>{l}</span>)}
                      {c.specialties?.slice(0,2).map((s) => <span key={s} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(46,139,154,0.12)", color: "var(--text-primary)" }}>{s}</span>)}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.accepting_patients ? "#48BB78" : "#FC8181", display: "inline-block" }} />
                        {c.accepting_patients ? "Accepting" : "Limited"}
                      </span>
                      <span>{feeLabel(c)}</span>
                      {c.rating && c.rating > 0 && (
                        <span><span style={{ color: "var(--saffron)" }}>★</span> {c.rating}</span>
                      )}
                    </div>
                  </div>
                  {/* CTA — desktop shows button, mobile handled by wrapping Link */}
                  <div className="hidden sm:flex flex-col gap-2 items-end justify-start shrink-0">
                    <span className="text-sm font-medium text-white px-4 py-2 rounded-lg" style={{ background: "var(--teal-700)" }}>
                      View profile
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  // Fallback mock
  return (
    <div>
      {mobile && <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} />}
      {header("4")}
      <div className="flex flex-col gap-3">
        {MOCK.map((c) => (
          <Link key={c.name} href={`/therapists/${c.slug}`} className="no-underline block">
            <div className="rounded-2xl border transition-shadow hover:shadow-md"
              style={{
                background: "var(--surface)",
                borderColor: c.featured ? "var(--saffron)" : "var(--border)",
                borderLeft: c.featured ? "4px solid var(--saffron)" : undefined,
              }}>
              <div className="p-4 flex gap-3">
                <div className="relative shrink-0">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center font-serif text-xl" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>
                    {c.initials}
                  </div>
                  {c.verified && (
                    <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-white" style={{ background: "var(--teal-500)", borderColor: "var(--surface)", fontSize: 10 }}>✓</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  {c.featured && <div className="text-xs font-medium tracking-wider uppercase mb-0.5" style={{ color: "var(--saffron)" }}>⭐ Featured</div>}
                  <div className="font-serif text-base mb-0.5 truncate" style={{ color: "var(--text-primary)" }}>{c.name}</div>
                  <div className="text-xs mb-2 truncate" style={{ color: "var(--text-muted)" }}>{c.title}</div>
                  <div className="flex flex-wrap gap-1 mb-2">
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(232,160,74,0.12)", color: "var(--text-primary)" }}>{c.ethnicity}</span>
                    {c.langs.slice(0,2).map((l) => <span key={l} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(99,102,241,0.1)", color: "var(--text-primary)" }}>{l}</span>)}
                    {c.specs.slice(0,2).map((s) => <span key={s} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(46,139,154,0.12)", color: "var(--text-primary)" }}>{s}</span>)}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.accepting ? "#48BB78" : "#FC8181", display: "inline-block" }} />
                      {c.accepting ? "Accepting" : "Limited"}
                    </span>
                    <span>{c.fee} / session</span>
                    <span><span style={{ color: "var(--saffron)" }}>★</span> {c.rating} ({c.reviews})</span>
                  </div>
                </div>
                <div className="hidden sm:flex flex-col gap-2 items-end justify-start shrink-0">
                  <span className="text-sm font-medium text-white px-4 py-2 rounded-lg" style={{ background: "var(--teal-700)" }}>
                    View profile
                  </span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
