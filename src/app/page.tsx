import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import { homeMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = homeMetadata;
import Footer from "@/components/layout/Footer";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import ClinicianAvatar from "@/components/ClinicianAvatar";
import CrisisBanner from "@/components/layout/CrisisBanner";
import {
  CLINICIAN_LISTING_FREE,
  CLINICIAN_OPTIONAL_UPGRADE,
  CLINICIAN_VERIFY_TIMELINE,
  DIRECTORY_SCALE_LINE,
} from "@/lib/marketing-copy";

const ethnicities: { label: string; flag: string }[] = [
  { label: "South Asian",     flag: "🇮🇳" },
  { label: "East Asian",      flag: "🇨🇳" },
  { label: "Southeast Asian", flag: "🇹🇭" },
  { label: "Central Asian",   flag: "🇰🇿" },
  { label: "South Indian",    flag: "🇮🇳" },
  { label: "Filipino",        flag: "🇵🇭" },
  { label: "Vietnamese",      flag: "🇻🇳" },
  { label: "Pakistani",       flag: "🇵🇰" },
  { label: "Bangladeshi",     flag: "🇧🇩" },
  { label: "Sri Lankan",      flag: "🇱🇰" },
  { label: "Nepali",          flag: "🇳🇵" },
  { label: "Diaspora",        flag: "🌏" },
];
const specialties = [
  "Anxiety & stress", "Depression", "Trauma & PTSD", "Cultural identity",
  "Family conflict", "Immigration stress", "ADHD", "Couples therapy",
  "Grief & loss", "Academic pressure", "OCD", "Eating disorders",
  "Addiction & substance use", "Postpartum & perinatal", "Anger management",
  "Men's mental health", "Child & adolescent", "Career & burnout",
  "Self-harm & suicidality", "Personality disorders", "Neurodiversity & autism",
  "Chronic illness & pain", "Relationship issues", "Schizophrenia & psychosis",
];

export default async function HomePage() {
  const sb = tryGetAdminSupabase();
  if (!sb) {
    return (
      <>
        <Suspense fallback={null}><Header /></Suspense>
        <main>
          <section style={{ background: "var(--teal-700)" }} className="py-12 md:py-20 px-4 md:px-6">
            <div className="max-w-screen-xl mx-auto text-center">
              <h1 className="font-serif text-3xl md:text-5xl text-white font-normal mb-4">Mental health care that understands your culture</h1>
              <Link href="/search" className="inline-block px-6 py-3 rounded-lg text-white font-medium text-sm no-underline mt-4" style={{ background: "var(--saffron)" }}>Find a therapist →</Link>
            </div>
          </section>
        </main>
        <Footer />
      </>
    );
  }
  const [{ count: clinicianCount }, { data: featuredClinicians }] = await Promise.all([
    sb.from("clinicians").select("id", { count: "exact", head: true }).eq("verification_status", "verified").is("deleted_at", null),
    sb.from("clinicians").select("id, slug, full_name, clinician_type, city, country, languages, specialties, fee_amount, fee_currency, accepting_patients, rating, review_count, photo_url, ethnicity")
      .eq("verification_status", "verified")
      .is("deleted_at", null)
      .in("subscription_tier", ["featured", "professional"])
      .order("subscription_tier", { ascending: false })
      .limit(3),
  ]);
  const featured = featuredClinicians ?? [];
  const stats = [
    { num: "Asia+", label: "Diaspora focus" },
    { num: "20+", label: "Languages" },
    { num: "Free", label: "Patient search" },
    { num: "Manual", label: "Verification" },
  ];
  return (
    <>
      <Suspense fallback={null}><Header /></Suspense>
      <CrisisBanner />
      <main>
        {/* HERO */}
        <section style={{ background: "var(--teal-700)" }} className="py-12 md:py-20 px-4 md:px-6">
          <div className="max-w-screen-xl mx-auto text-center">
            <h1 className="font-serif text-3xl md:text-5xl text-white font-normal mb-4 md:mb-5 leading-tight">
              Find an Asian therapist who understands your culture
            </h1>
            <p className="text-base md:text-lg mb-8 md:mb-10 max-w-2xl mx-auto leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
              Find verified Asian psychologists and psychiatrists who speak your language — literally and culturally.
            </p>
            {/* Mobile: single search input */}
            <form action="/search" method="GET" className="md:hidden flex bg-white rounded-xl overflow-hidden shadow-xl mb-4">
              <input type="text" name="q" aria-label="Search by specialty, name, or location" placeholder="Specialty, name, or location…" className="flex-1 px-4 py-3.5 text-sm outline-none" style={{ color: "#1A2530" }} />
              <button type="submit" className="px-5 py-3.5 text-sm font-medium text-white shrink-0 flex items-center border-0 cursor-pointer" style={{ background: "var(--saffron)" }}>
                Search
              </button>
            </form>
            {/* Desktop: two-field search */}
            <form action="/search" method="GET" className="hidden md:flex max-w-2xl mx-auto bg-white rounded-xl overflow-hidden shadow-xl mb-4">
              <input type="text" name="q" aria-label="What do you need help with" placeholder="Anxiety, depression, trauma…" className="flex-1 px-5 py-4 text-sm outline-none" style={{ color: "#1A2530" }} />
              <input type="text" name="location" aria-label="Location" placeholder="London, Nepal, Online…" className="px-4 py-4 text-sm outline-none border-l" style={{ borderColor: "#DDE3E8", color: "#1A2530", width: 180 }} />
              <button type="submit" className="px-6 py-4 text-sm font-medium text-white shrink-0 flex items-center border-0 cursor-pointer" style={{ background: "var(--saffron)" }}>
                Find therapist
              </button>
            </form>
            <div className="flex justify-center mt-5">
              <Link href="/start" className="text-sm no-underline flex items-center gap-2 px-5 py-2.5 rounded-full border transition-colors hover:bg-white/10" style={{ borderColor: "rgba(255,255,255,0.3)", color: "rgba(255,255,255,0.85)" }}>
                🤔 Not sure who to see? &nbsp;<strong>Help me find the right therapist →</strong>
              </Link>
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {["Nepali","South Indian","Chinese","Filipino","Pakistani","Bengali","Sri Lankan","Vietnamese"].map((e) => (
                <Link key={e} href={`/search?ethnicity=${encodeURIComponent(e)}`} className="text-xs px-3 py-1.5 rounded-full border no-underline hover:bg-white/10 transition-colors" style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.8)" }}>{e}</Link>
              ))}
            </div>
          </div>
        </section>

        {/* STATS */}
        <section style={{ background: "var(--brand-deep)" }} className="py-8 px-6">
          <div className="max-w-screen-xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-serif text-3xl text-white">{s.num}</div>
                <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* PATIENT EARLY-ACCESS NOTICE — shown while clinician numbers are low */}
        {(clinicianCount ?? 0) < 10 && (
          <section className="py-8 px-4 md:px-6" style={{ background: "var(--surface)" }}>
            <div className="max-w-screen-xl mx-auto">
              <div className="rounded-2xl px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
                style={{ background: "rgba(232,160,74,0.10)", border: "1.5px solid var(--saffron)" }}>
                <div className="text-2xl">🌱</div>
                <div className="flex-1">
                  <div className="font-semibold text-sm mb-1" style={{ color: "var(--text-primary)" }}>
                    We&apos;re just getting started — and growing fast
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    Our verified directory is growing every week across Asia and the diaspora. Join the patient waitlist and we&apos;ll email you when a clinician matches your language and background in your area.
                  </p>
                </div>
                <Link href="/signup/patient" className="shrink-0 px-5 py-2.5 rounded-xl text-sm font-semibold no-underline whitespace-nowrap"
                  style={{ background: "var(--saffron)", color: "white" }}>
                  Join waitlist →
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* FEATURED CLINICIANS — only show when we have enough to look credible */}
        {featured.length >= 3 && (
          <section className="py-10 md:py-16 px-4 md:px-6" style={{ background: "var(--ground)" }}>
            <div className="max-w-screen-xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="font-serif text-2xl font-normal" style={{ color: "var(--text-primary)" }}>Featured clinicians</h2>
                  <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Verified professionals this week</p>
                </div>
                <Link href="/search" className="text-sm no-underline font-medium" style={{ color: "var(--teal-500)" }}>View all →</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {featured.map((c) => {
                  const feeStr = c.fee_amount ? `${c.fee_currency ?? "NPR"} ${c.fee_amount.toLocaleString()}` : null;
                  const location = [c.city, c.country].filter(Boolean).join(", ");
                  const rating = c.rating ?? 0;
                  return (
                    <Link key={c.id} href={`/therapists/${c.slug}`}
                      className="no-underline block rounded-2xl border p-5 transition-shadow hover:shadow-lg"
                      style={{ background: "var(--surface)", borderColor: "var(--border)", color: "inherit" }}>
                      <div className="flex items-start gap-3 mb-3">
                        <div className="relative shrink-0">
                          <ClinicianAvatar
                            photoUrl={c.photo_url}
                            name={c.full_name}
                            slug={c.slug}
                            size={200}
                            className="w-14 h-14 rounded-full object-cover"
                          />
                          <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 flex items-center justify-center text-xs text-white" style={{ background: "var(--teal-500)", borderColor: "var(--surface)", fontSize: 9 }}>✓</div>
                        </div>
                        <div>
                          <div className="font-serif text-base" style={{ color: "var(--text-primary)" }}>{c.full_name}</div>
                          <div className="text-xs mt-0.5 capitalize" style={{ color: "var(--text-muted)" }}>{c.clinician_type}</div>
                          {location && <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>📍 {location}</div>}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {(c.ethnicity ?? []).slice(0,1).map((e: string) => <span key={e} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(232,160,74,0.12)", color: "var(--text-primary)" }}>{e}</span>)}
                        {(c.languages ?? []).slice(0,2).map((l: string) => <span key={l} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(99,102,241,0.1)", color: "var(--text-primary)" }}>{l}</span>)}
                        {(c.specialties ?? []).slice(0,2).map((s: string) => <span key={s} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "rgba(46,139,154,0.12)", color: "var(--text-primary)" }}>{s}</span>)}
                      </div>
                      <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
                        {rating > 0 ? <span><span style={{ color: "var(--saffron)" }}>{"★".repeat(Math.round(rating))}</span> {rating} ({c.review_count ?? 0})</span> : <span>New</span>}
                        {feeStr && <span>{feeStr} / session</span>}
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: c.accepting_patients ? "#48BB78" : "#FC8181" }}></span>
                          {c.accepting_patients ? "Accepting" : "Limited"}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* CLINICIAN RECRUITMENT BANNER — shown always, prominent when < 3 clinicians */}
        <section className="py-10 md:py-14 px-4 md:px-6" style={{ background: "var(--ground)" }}>
          <div className="max-w-screen-xl mx-auto">
            <Link href="/signup/clinician" className="no-underline block rounded-2xl overflow-hidden group"
              style={{ background: "linear-gradient(135deg, #1B4F5C 0%, #163F4A 100%)", color: "inherit" }}>
              <div className="flex flex-col md:flex-row items-center gap-6 md:gap-10 p-7 md:p-10">
                {/* Left: text */}
                <div className="flex-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-4"
                    style={{ background: "var(--saffron)", color: "white" }}>
                    ✦ FREE — no credit card needed
                  </div>
                  <h3 className="font-serif text-2xl md:text-3xl font-normal text-white mb-3 leading-tight">
                    Are you a psychologist or psychiatrist?<br className="hidden md:block" /> List your practice free.
                  </h3>
                  <p className="text-sm leading-relaxed mb-5" style={{ color: "rgba(255,255,255,0.7)" }}>
                    {DIRECTORY_SCALE_LINE} {CLINICIAN_VERIFY_TIMELINE}
                  </p>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6">
                    {[CLINICIAN_LISTING_FREE, "Found by language & ethnicity", CLINICIAN_OPTIONAL_UPGRADE].map(pt => (
                      <div key={pt} className="flex items-center gap-2 text-xs" style={{ color: "rgba(255,255,255,0.75)" }}>
                        <span style={{ color: "#68D391", fontWeight: 700 }}>✓</span> {pt}
                      </div>
                    ))}
                  </div>
                  <div className="inline-flex items-center gap-3">
                    <span className="inline-block px-6 py-3 rounded-xl text-sm font-semibold transition-opacity group-hover:opacity-90"
                      style={{ background: "var(--saffron)", color: "white" }}>
                      List my practice →
                    </span>
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>Takes 5 minutes</span>
                  </div>
                </div>
                {/* Right: stat pills */}
                <div className="flex md:flex-col gap-3 flex-wrap justify-center">
                  {[
                    { num: "Weekly", label: "New listings" },
                    { num: "20+", label: "Languages" },
                    { num: "Free", label: "To list" },
                  ].map(s => (
                    <div key={s.label} className="rounded-xl px-5 py-4 text-center min-w-[80px]"
                      style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}>
                      <div className="font-serif text-2xl text-white">{s.num}</div>
                      <div className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* BROWSE BY ETHNICITY */}
        <section className="py-10 md:py-16 px-4 md:px-6" style={{ background: "var(--surface)" }}>
          <div className="max-w-screen-xl mx-auto">
            <h2 className="font-serif text-2xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>Browse by background</h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Find a therapist who shares your cultural heritage</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {ethnicities.map((e) => (
                <Link key={e.label} href={`/search?ethnicity=${e.label}`} className="rounded-xl border p-4 text-center no-underline transition-colors hover:shadow-md" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "var(--ground)" }}>
                  <div className="text-2xl mb-2">{e.flag}</div>
                  <div className="text-xs font-medium">{e.label}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* BROWSE BY SPECIALTY */}
        <section className="py-10 md:py-16 px-4 md:px-6" style={{ background: "var(--ground)" }}>
          <div className="max-w-screen-xl mx-auto">
            <h2 className="font-serif text-2xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>Browse by specialty</h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Whatever you&apos;re working through, find someone who specialises in it</p>
            <div className="flex flex-wrap gap-3">
              {specialties.map((s) => (
                <Link key={s} href={`/search?specialty=${s}`} className="text-sm px-4 py-2 rounded-full border no-underline transition-colors hover:shadow-sm" style={{ borderColor: "rgba(46,139,154,0.3)", color: "var(--teal-500)", background: "rgba(46,139,154,0.1)" }}>{s}</Link>
              ))}
            </div>
          </div>
        </section>

        {/* CLINICIAN CTA */}
        <section className="py-10 md:py-16 px-4 md:px-6" style={{ background: "var(--teal-700)" }}>
          <div className="max-w-screen-xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-serif text-2xl font-normal text-white mb-2">Are you a psychologist or psychiatrist?</h2>
              <p className="text-sm max-w-lg leading-relaxed" style={{ color: "rgba(255,255,255,0.7)" }}>
                Join Asia&apos;s cultural mental health directory. {CLINICIAN_LISTING_FREE} {CLINICIAN_OPTIONAL_UPGRADE}
              </p>
            </div>
            <Link href="/signup/clinician" className="shrink-0 px-6 py-3 rounded-lg text-white font-medium text-sm no-underline" style={{ background: "var(--saffron)" }}>
              List your practice →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
