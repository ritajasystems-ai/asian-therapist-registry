"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { SEARCH_SPECIALTY_SUGGESTIONS } from "@/lib/search-specialties";
import HelpWithFilterPills from "@/components/search/HelpWithFilterPills";

type DbClinician = {
  country: string;
  languages: string[];
  ethnicity: string[];
  specialties: string[];
};

export default function FilterPanel({ dbClinicians }: { dbClinicians: DbClinician[] | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const formatFilter = searchParams.get("format") ?? "";
  const acceptingFilter = searchParams.get("accepting") === "true";
  const countryFilter = searchParams.get("country") ?? "";
  const languageFilter = searchParams.get("language") ?? "";
  const ethnicityFilter = searchParams.get("ethnicity") ?? "";
  const specialtyFilter = searchParams.get("specialty") ?? "";

  const rows = dbClinicians ?? [];
  const countries = Array.from(new Set(rows.map(c => c.country).filter(Boolean))).sort();
  const languages = Array.from(new Set(rows.flatMap(c => c.languages ?? []).filter(Boolean))).sort();
  const ethnicities = Array.from(new Set(rows.flatMap(c => c.ethnicity ?? []).filter(Boolean))).sort();
  const specialtyOptions = Array.from(
    new Set([...SEARCH_SPECIALTY_SUGGESTIONS, ...rows.flatMap((c) => c.specialties ?? [])]),
  ).sort();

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

  return (
    <aside className="sticky rounded-2xl border overflow-hidden" style={{ top: 100, background: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="px-4 py-3 border-b text-xs font-medium tracking-widest uppercase" style={{ background: "var(--teal-50)", borderColor: "var(--border)", color: "var(--accent-fg)" }}>
        Refine results
      </div>

      {/* Country / region */}
      {countries.length > 0 && (
        <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Country / region</div>
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            {countries.map((c) => (
              <label key={c} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: countryFilter === c ? "var(--accent-emphasis)" : "var(--text-secondary)" }}>
                <input type="checkbox" checked={countryFilter === c} onChange={() => toggleSingle("country", countryFilter, c)} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
                <span className={countryFilter === c ? "font-medium" : ""}>{c}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Language */}
      {languages.length > 0 && (
        <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Language</div>
          <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
            {languages.map((l) => (
              <label key={l} className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: languageFilter === l ? "var(--accent-emphasis)" : "var(--text-secondary)" }}>
                <input type="checkbox" checked={languageFilter === l} onChange={() => toggleSingle("language", languageFilter, l)} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
                <span className={languageFilter === l ? "font-medium" : ""}>{l}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Specialty / issue */}
      {specialtyOptions.length > 0 && (
        <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Help with</div>
          <HelpWithFilterPills
            options={specialtyOptions}
            active={specialtyFilter}
            onToggle={(s) => toggleSingle("specialty", specialtyFilter, s)}
          />
        </div>
      )}

      {/* Ethnicity */}
      {ethnicities.length > 0 && (
        <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Clinician ethnicity</div>
          <div className="flex flex-wrap gap-1.5">
            {ethnicities.map((e) => (
              <button key={e} type="button" onClick={() => toggleSingle("ethnicity", ethnicityFilter, e)}
                className="text-xs px-2.5 py-1 rounded-full border transition-colors"
                style={ethnicityFilter === e
                  ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
                  : { background: "var(--surface)", borderColor: "var(--border-strong)", color: "var(--text-primary)" }}>
                {e}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Session type */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Session type</div>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
            <input type="checkbox" checked={formatFilter === "online"} onChange={() => toggleFormat("online")} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
            Online video
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
            <input type="checkbox" checked={formatFilter === "in_person"} onChange={() => toggleFormat("in_person")} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
            In-person
          </label>
        </div>
      </div>

      {/* Availability */}
      <div className="px-4 py-4">
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Availability</div>
        <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
          <input type="checkbox" checked={acceptingFilter} onChange={toggleAccepting} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
          Accepting new patients
        </label>
      </div>
    </aside>
  );
}
