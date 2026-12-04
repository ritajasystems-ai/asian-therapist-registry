"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { SEARCH_SPECIALTY_SUGGESTIONS } from "@/lib/search-specialties";
import { isClinicianProfilePath } from "@/lib/profile-routes";

const quickFilters = [
  { label: "All types", value: "all" },
  { label: "Psychologist", value: "psychologist" },
  { label: "Psychiatrist", value: "psychiatrist" },
  { label: "Counsellor", value: "counsellor" },
  { label: "Online only", value: "online" },
  { label: "In-person", value: "in_person" },
  { label: "Accepting", value: "accepting" },
];

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [specialty, setSpecialty] = useState(searchParams.get("specialty") ?? "");
  const [menuOpen, setMenuOpen] = useState(false);
  const hideQuickFilters = isClinicianProfilePath(pathname);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams(pathname === "/search" ? searchParams.toString() : "");
    if (query.trim()) params.set("q", query.trim());
    else params.delete("q");
    if (location.trim()) params.set("location", location.trim());
    else params.delete("location");
    if (specialty) params.set("specialty", specialty);
    else params.delete("specialty");
    router.push(`/search?${params.toString()}`);
  }

  // Derived from the URL on every render so back/forward and direct links
  // always keep the highlighted button in sync with what's actually filtered.
  const activeType = searchParams.get("type") ?? "all";
  const activeFormat = searchParams.get("format") ?? "";
  const activeAccepting = searchParams.get("accepting") === "true";

  function isActive(value: string) {
    if (value === "all") return activeType === "all" && !activeFormat && !activeAccepting;
    if (["psychologist", "psychiatrist", "counsellor"].includes(value)) return activeType === value;
    if (value === "online" || value === "in_person") return activeFormat === value;
    if (value === "accepting") return activeAccepting;
    return false;
  }

  function handleFilter(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") {
      params.delete("type");
      params.delete("format");
      params.delete("accepting");
    } else if (["psychologist", "psychiatrist", "counsellor"].includes(value)) {
      // Toggle off if already active; otherwise switch type (only one type at a time)
      if (activeType === value) params.delete("type");
      else params.set("type", value);
    } else if (value === "online" || value === "in_person") {
      if (activeFormat === value) params.delete("format");
      else params.set("format", value);
    } else if (value === "accepting") {
      if (activeAccepting) params.delete("accepting");
      else params.set("accepting", "true");
    }
    // Quick filters only make sense on the search results page — anywhere
    // else (country pages, clinician profiles) they'd silently no-op since
    // those pages don't read/apply these params at all.
    const base = pathname === "/search" ? pathname : "/search";
    router.push(`${base}?${params.toString()}`);
  }

  return (
    <header style={{ background: "var(--teal-700)" }} className="sticky top-0 z-50 shadow-lg">
      {/* Top bar */}
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center gap-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 no-underline">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg" style={{ background: "var(--saffron)" }}>
            🌏
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="text-white font-serif text-lg leading-none">AsianTherapist</div>
            <div className="text-xs tracking-widest uppercase" style={{ color: "var(--teal-200)" }}>Find your cultural match</div>
          </div>
          <div className="text-white font-serif text-base leading-none sm:hidden">AsianTherapist</div>
        </Link>

        {/* Search bar — hidden on mobile, shown md+ */}
        <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-2xl bg-white rounded-lg overflow-hidden">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Specialty, condition, or name…"
            className="flex-1 min-w-0 px-4 py-2.5 text-sm outline-none"
            style={{ color: "#1A2530" }}
          />
          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            aria-label="What you need help with"
            className="hidden lg:block px-2 py-2.5 text-sm outline-none border-l shrink-0 max-w-[148px]"
            style={{ borderColor: "#DDE3E8", color: specialty ? "#1A2530" : "#64748B", background: "#fff" }}
          >
            <option value="">Help with…</option>
            {SEARCH_SPECIALTY_SUGGESTIONS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Country or city"
            className="px-3 py-2.5 text-sm outline-none border-l shrink-0"
            style={{ borderColor: "#DDE3E8", color: "#1A2530", width: 118 }}
          />
          <button type="submit" className="px-4 py-2.5 text-sm font-medium text-white shrink-0" style={{ background: "var(--saffron)" }}>
            Search
          </button>
        </form>

        {/* Nav — desktop */}
        <nav className="hidden md:flex items-center gap-1 ml-auto shrink-0">
          <Link href="/for-clinicians" className="text-sm px-3 py-1.5 rounded text-white/80 hover:bg-white/10 transition-colors">
            For clinicians
          </Link>
          <Link href="/resources" className="text-sm px-3 py-1.5 rounded text-white/80 hover:bg-white/10 transition-colors">
            Resources
          </Link>
          <Link href="/practice-room" className="text-sm px-3 py-1.5 rounded text-white/80 hover:bg-white/10 transition-colors">
            Practice Room
          </Link>
          <Link href="/about" className="text-sm px-3 py-1.5 rounded text-white/80 hover:bg-white/10 transition-colors">
            About
          </Link>
          <Link href="/login" className="text-sm px-3 py-1.5 rounded text-white/80 hover:bg-white/10 transition-colors">
            Log in
          </Link>
          <Link href="/signup/patient" className="text-sm px-3 py-1.5 rounded text-white/80 hover:bg-white/10 transition-colors border no-underline" style={{ borderColor: "rgba(255,255,255,0.3)" }}>
            I&apos;m a patient
          </Link>
          <Link href="/signup/clinician" className="text-sm px-4 py-1.5 rounded font-medium text-white ml-1 transition-opacity hover:opacity-90 no-underline" style={{ background: "var(--saffron)" }}>
            List my practice
          </Link>
        </nav>

        {/* Mobile right side — search icon + hamburger */}
        <div className="flex items-center gap-2 ml-auto md:hidden">
          <Link href="/search" aria-label="Search therapists" className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:bg-white/10 transition-colors">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </Link>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-white/80 hover:bg-white/10 transition-colors"
            aria-label="Menu"
          >
            {menuOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12"/>
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            )}
          </button>
        </div>
      </div>

      {!hideQuickFilters && (
      <div style={{ background: "var(--brand-deep)" }} className="px-4 py-2 overflow-x-auto scrollbar-hide">
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-xs tracking-wide mr-1 shrink-0" style={{ color: "rgba(255,255,255,0.4)" }}>
            Filter:
          </span>
          {quickFilters.map((f) => (
            <button
              key={f.value}
              onClick={() => handleFilter(f.value)}
              className="text-xs px-3 py-1 rounded-full border transition-colors whitespace-nowrap shrink-0"
              style={
                isActive(f.value)
                  ? { background: "var(--saffron)", borderColor: "var(--saffron)", color: "white" }
                  : { background: "rgba(255,255,255,0.08)", borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.75)" }
              }
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Mobile menu drawer */}
      {menuOpen && (
        <div style={{ background: "var(--teal-800)" }} className="md:hidden px-4 pb-4 flex flex-col gap-1 border-t" onClick={() => setMenuOpen(false)}>
          <Link href="/therapists" className="text-sm py-3 text-white/80 border-b no-underline" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            Find a therapist
          </Link>
          <Link href="/for-clinicians" className="text-sm py-3 text-white/80 border-b no-underline" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            For clinicians
          </Link>
          <Link href="/resources" className="text-sm py-3 text-white/80 border-b no-underline" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            Resources
          </Link>
          <Link href="/practice-room" className="text-sm py-3 text-white/80 border-b no-underline" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            Practice Room
          </Link>
          <Link href="/about" className="text-sm py-3 text-white/80 border-b no-underline" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            About
          </Link>
          <Link href="/blog" className="text-sm py-3 text-white/80 border-b no-underline" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            Blog
          </Link>
          <div className="flex flex-col gap-2 pt-3">
            <Link href="/login" className="text-center text-sm py-2.5 rounded-lg border text-white/80 no-underline" style={{ borderColor: "rgba(255,255,255,0.3)" }}>
              Log in
            </Link>
            <Link href="/signup/patient" className="text-center text-sm py-2.5 rounded-lg border text-white/80 no-underline" style={{ borderColor: "rgba(255,255,255,0.3)" }}>
              🧑‍💼 I&apos;m a patient — Sign up free
            </Link>
            <Link href="/signup/clinician" className="text-center text-sm py-2.5 rounded-lg font-medium text-white no-underline" style={{ background: "var(--saffron)" }}>
              🩺 List my practice
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
