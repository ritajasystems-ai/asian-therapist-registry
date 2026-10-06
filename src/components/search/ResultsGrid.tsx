"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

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

function FilterSheet({ open, onClose, dbClinicians }: { open: boolean; onClose: () => void; dbClinicians: DbClinician[] | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const formatFilter = searchParams.get("format") ?? "";
  const acceptingFilter = searchParams.get("accepting") === "true";
  const countryFilter = searchParams.get("country") ?? "";
  const languageFilter = searchParams.get("language") ?? "";

  const rows = dbClinicians ?? [];
  const countries = Array.from(new Set(rows.map(c => c.country).filter(Boolean))).sort();
  const languages = Array.from(new Set(rows.flatMap(c => c.languages ?? []).filter(Boolean))).sort();

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) params.delete(key);
    else params.set(key, value);
    router.push(`/search?${params.toString()}`);
  }

  function toggleFormat(value: "online" | "in_person") {
    setParam("format", formatFilter === value ? null : value);
  }

  function toggleAccepting() {
    setParam("accepting", acceptingFilter ? null : "true");
  }

  function toggleSingle(key: string, current: string, value: string) {
    setParam(key, current === value ? null : value);
  }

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

        {countries.length > 0 && (
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Country / region</div>
            <div className="flex flex-wrap gap-2">
              {countries.map((c) => (
                <button key={c} type="button" onClick={() => toggleSingle("country", countryFilter, c)}
                  className="text-xs px-3 py-1.5 rounded-full border"
                  style={countryFilter === c
                    ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                    : { background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)" }}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {languages.length > 0 && (
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Language</div>
            <div className="flex flex-wrap gap-2">
              {languages.map((l) => (
                <button key={l} type="button" onClick={() => toggleSingle("language", languageFilter, l)}
                  className="text-xs px-3 py-1.5 rounded-full border"
                  style={languageFilter === l
                    ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                    : { background: "rgba(46,139,154,0.12)", borderColor: "rgba(46,139,154,0.25)", color: "var(--text-primary)" }}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Session type</div>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-secondary)" }}>
              <input type="checkbox" checked={formatFilter === "online"} onChange={() => toggleFormat("online")} className="w-4 h-4" style={{ accentColor: "var(--teal-500)" }} />
              Online video
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-secondary)" }}>
              <input type="checkbox" checked={formatFilter === "in_person"} onChange={() => toggleFormat("in_person")} className="w-4 h-4" style={{ accentColor: "var(--teal-500)" }} />
              In-person
            </label>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Availability</div>
          <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-secondary)" }}>
            <input type="checkbox" checked={acceptingFilter} onChange={toggleAccepting} className="w-4 h-4" style={{ accentColor: "var(--teal-500)" }} />
            Accepting new patients
          </label>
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
  const [sortBy, setSortBy] = useState<"match" | "rating" | "fee">("match");
  const searchParams = useSearchParams();
  const typeFilter = searchParams.get("type");
  const formatFilter = searchParams.get("format");
  const acceptingFilter = searchParams.get("accepting");
  const countryFilter = searchParams.get("country");
  const languageFilter = searchParams.get("language");
  const ethnicityFilter = searchParams.get("ethnicity");
  const queryFilter = searchParams.get("q")?.trim().toLowerCase();
  const locationFilter = searchParams.get("location")?.trim().toLowerCase();

  const filteredClinicians = (dbClinicians ?? []).filter(c => {
    if (typeFilter && c.clinician_type !== typeFilter) return false;
    if (formatFilter === "online" && !c.session_formats?.includes("online")) return false;
    if (formatFilter === "in_person" && !c.session_formats?.includes("in-person") && !c.session_formats?.includes("in_person")) return false;
    if (acceptingFilter === "true" && !c.accepting_patients) return false;
    if (countryFilter && c.country?.toLowerCase() !== countryFilter.toLowerCase()) return false;
    if (languageFilter && !c.languages?.some(l => l.toLowerCase() === languageFilter.toLowerCase())) return false;
    if (ethnicityFilter && !c.ethnicity?.some(e => e.toLowerCase() === ethnicityFilter.toLowerCase())) return false;
    if (locationFilter) {
      const loc = [c.city, c.country].filter(Boolean).join(" ").toLowerCase();
      if (!loc.includes(locationFilter)) return false;
    }
    if (queryFilter) {
      const haystack = [c.full_name, c.bio, ...(c.specialties ?? []), c.city, c.country]
        .filter(Boolean).join(" ").toLowerCase();
      if (!haystack.includes(queryFilter)) return false;
    }
    return true;
  });

  if (sortBy === "rating") {
    filteredClinicians.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  } else if (sortBy === "fee") {
    filteredClinicians.sort((a, b) => (a.fee_amount ?? Infinity) - (b.fee_amount ?? Infinity));
  }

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
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "match" | "rating" | "fee")}
          className="border rounded-lg px-3 py-1.5 text-sm outline-none"
          style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text-secondary)" }}
        >
          <option value="match">Best match</option>
          <option value="rating">Highest rated</option>
          <option value="fee">Fee: low to high</option>
        </select>
      </div>
    </div>
  );

  if (filteredClinicians.length > 0) {
    return (
      <div>
        {mobile && <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} dbClinicians={dbClinicians} />}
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

  // No matches — either no clinicians in the directory yet, or the current filters exclude everyone
  return (
    <div>
      {mobile && <FilterSheet open={filterOpen} onClose={() => setFilterOpen(false)} dbClinicians={dbClinicians} />}
      {header(0)}
      <div className="rounded-2xl border flex flex-col items-center text-center py-16 px-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="text-3xl mb-3">🔍</div>
        <div className="font-serif text-lg mb-1" style={{ color: "var(--text-primary)" }}>
          {(dbClinicians?.length ?? 0) > 0 ? "No therapists found" : "Be the first therapist listed here"}
        </div>
        <p className="text-sm max-w-sm mb-5" style={{ color: "var(--text-muted)" }}>
          {(dbClinicians?.length ?? 0) > 0
            ? "No one matches your current filters. Try clearing a filter to see more results."
            : "AsianTherapist is a new and growing directory. Clinicians matching this search haven't joined yet — list your practice free and be the first patients find."}
        </p>
        {(dbClinicians?.length ?? 0) === 0 && (
          <Link
            href="/for-clinicians"
            className="text-sm font-medium text-white px-5 py-2.5 rounded-lg no-underline"
            style={{ background: "var(--teal-700)" }}
          >
            List your practice free →
          </Link>
        )}
      </div>
    </div>
  );
}
