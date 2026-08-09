import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getAdminSupabase } from "@/lib/admin-auth";

const ethnicities = ["South Asian","East Asian","Southeast Asian","Central Asian","South Indian","Filipino","Vietnamese","Pakistani","Bangladeshi","Sri Lankan","Nepali","Diaspora"];
const specialties = ["Anxiety & stress","Depression","Trauma & PTSD","Cultural identity","Family conflict","Immigration stress","ADHD","Couples therapy","Grief & loss","Academic pressure"];

function initials(name: string) {
  return (name ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0].toUpperCase()).join("");
}

export default async function HomePage() {
  const sb = getAdminSupabase();
  const [{ count: clinicianCount }, { data: featuredClinicians }] = await Promise.all([
    sb.from("clinicians").select("id", { count: "exact", head: true }).eq("verification_status", "verified"),
    sb.from("clinicians").select("id, slug, full_name, clinician_type, city, country, languages, specialties, fee_amount, fee_currency, accepting_patients, rating, review_count, photo_url, ethnicity")
      .eq("verification_status", "verified")
      .in("subscription_tier", ["featured", "professional"])
      .order("subscription_tier", { ascending: false })
      .limit(3),
  ]);
  const featured = featuredClinicians ?? [];
  const stats = [
    { num: clinicianCount ? `${clinicianCount}` : "Growing", label: "Verified clinicians" },
    { num: "48", label: "Countries covered" },
    { num: "32", label: "Languages" },
    { num: "Free", label: "For patients" },
  ];
  return (
    <>
      <Header />
      <main>
        {/* HERO */}
        <section style={{ background: "var(--teal-700)" }} className="py-20 px-6">
          <div className="max-w-screen-xl mx-auto text-center">
            <h1 className="font-serif text-5xl text-white font-normal mb-5 leading-tight">
              Mental health care that understands<br />your culture
            </h1>
            <p className="text-lg mb-10 max-w-2xl mx-auto leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
              Find verified Asian psychologists and psychiatrists who speak your language — literally and culturally. Serving the global Asian community in 48 countries.
            </p>
            <div className="flex max-w-2xl mx-auto bg-white rounded-xl overflow-hidden shadow-xl">
              <input type="text" placeholder="Anxiety, depression, trauma…" className="flex-1 px-5 py-4 text-sm outline-none" style={{ color: "#1A2530" }} />
              <input type="text" placeholder="London, Nepal, Online…" className="px-4 py-4 text-sm outline-none border-l" style={{ borderColor: "#DDE3E8", color: "#1A2530", width: 180 }} />
              <Link href="/search" className="px-6 py-4 text-sm font-medium text-white shrink-0 no-underline flex items-center" style={{ background: "var(--saffron)" }}>
                Find therapist
              </Link>
            </div>
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {["Nepali","South Indian","Chinese","Filipino","Pakistani","Bengali","Sri Lankan","Vietnamese"].map((e) => (
                <Link key={e} href={`/search?ethnicity=${e}`} className="text-xs px-3 py-1.5 rounded-full border no-underline hover:bg-white/10 transition-colors" style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.8)" }}>{e}</Link>
              ))}
            </div>
          </div>
        </section>

        {/* STATS */}
        <section style={{ background: "var(--teal-900)" }} className="py-8 px-6">
          <div className="max-w-screen-xl mx-auto grid grid-cols-4 gap-6 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-serif text-3xl text-white">{s.num}</div>
                <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURED CLINICIANS */}
        <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
          <div className="max-w-screen-xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="font-serif text-2xl font-normal" style={{ color: "var(--text-primary)" }}>Featured clinicians</h2>
                <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Verified professionals this week</p>
              </div>
              <Link href="/search" className="text-sm no-underline font-medium" style={{ color: "var(--teal-500)" }}>View all →</Link>
            </div>
            <div className="grid grid-cols-3 gap-5">
              {featured.map((c) => {
                const feeStr = c.fee_amount ? `${c.fee_currency ?? "NPR"} ${c.fee_amount.toLocaleString()}` : null;
                const location = [c.city, c.country].filter(Boolean).join(", ");
                const rating = c.rating ?? 0;
                const ini = initials(c.full_name ?? "?");
                return (
                  <Link key={c.id} href={`/therapists/${c.slug}`}
                    className="no-underline block rounded-2xl border p-5 transition-shadow hover:shadow-lg"
                    style={{ background: "var(--surface)", borderColor: "var(--border)", color: "inherit" }}>
                    <div className="flex items-start gap-3 mb-3">
                      <div className="relative shrink-0">
                        {c.photo_url ? (
                          <img src={c.photo_url} alt={c.full_name ?? ""} className="w-14 h-14 rounded-full object-cover" />
                        ) : (
                          <div className="w-14 h-14 rounded-full flex items-center justify-center font-serif text-xl" style={{ background: "var(--teal-200)", color: "var(--teal-700)" }}>{ini}</div>
                        )}
                        <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 flex items-center justify-center text-xs text-white" style={{ background: "var(--teal-500)", borderColor: "var(--surface)", fontSize: 9 }}>✓</div>
                      </div>
                      <div>
                        <div className="font-serif text-base" style={{ color: "var(--text-primary)" }}>{c.full_name}</div>
                        <div className="text-xs mt-0.5 capitalize" style={{ color: "var(--text-muted)" }}>{c.clinician_type}</div>
                        {location && <div className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>📍 {location}</div>}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {(c.ethnicity ?? []).slice(0,1).map((e: string) => <span key={e} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--saffron-light)", color: "#7A4F0A" }}>{e}</span>)}
                      {(c.languages ?? []).slice(0,2).map((l: string) => <span key={l} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#EEF2FF", color: "#3730A3" }}>{l}</span>)}
                      {(c.specialties ?? []).slice(0,2).map((s: string) => <span key={s} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--teal-50)", color: "var(--teal-700)" }}>{s}</span>)}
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
              {featured.length === 0 && (
                <div className="col-span-3 text-center py-8 text-sm" style={{ color: "var(--text-muted)" }}>
                  Verified clinicians coming soon. <Link href="/signup/clinician" style={{ color: "var(--teal-500)" }}>Join as a clinician →</Link>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* BROWSE BY ETHNICITY */}
        <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
          <div className="max-w-screen-xl mx-auto">
            <h2 className="font-serif text-2xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>Browse by background</h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Find a therapist who shares your cultural heritage</p>
            <div className="grid grid-cols-6 gap-3">
              {ethnicities.map((e) => (
                <Link key={e} href={`/search?ethnicity=${e}`} className="rounded-xl border p-4 text-center no-underline transition-colors hover:shadow-md" style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "var(--ground)" }}>
                  <div className="text-2xl mb-2">🌏</div>
                  <div className="text-xs font-medium">{e}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* BROWSE BY SPECIALTY */}
        <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
          <div className="max-w-screen-xl mx-auto">
            <h2 className="font-serif text-2xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>Browse by specialty</h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Whatever you&apos;re working through, find someone who specialises in it</p>
            <div className="flex flex-wrap gap-3">
              {specialties.map((s) => (
                <Link key={s} href={`/search?specialty=${s}`} className="text-sm px-4 py-2 rounded-full border no-underline transition-colors hover:shadow-sm" style={{ borderColor: "var(--teal-200)", color: "var(--teal-700)", background: "var(--teal-50)" }}>{s}</Link>
              ))}
            </div>
          </div>
        </section>

        {/* CLINICIAN CTA */}
        <section className="py-16 px-6" style={{ background: "var(--teal-700)" }}>
          <div className="max-w-screen-xl mx-auto flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-normal text-white mb-2">Are you a psychologist or psychiatrist?</h2>
              <p className="text-sm max-w-lg leading-relaxed" style={{ color: "rgba(255,255,255,0.7)" }}>
                Join Asia&apos;s most trusted cultural mental health directory. Free basic listing, upgrade when you&apos;re ready. Reach patients across 48 countries who are actively looking for someone like you.
              </p>
            </div>
            <Link href="/signup/clinician" className="shrink-0 px-6 py-3 rounded-lg text-white font-medium text-sm no-underline ml-12" style={{ background: "var(--saffron)" }}>
              List your practice →
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
