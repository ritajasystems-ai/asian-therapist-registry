import Link from "next/link";
import type { Metadata } from "next";
import { COUNTRIES } from "@/lib/countries";

export const metadata: Metadata = {
  title: "About — AsianTherapist",
  description: "AsianTherapist is a global directory connecting the Asian diaspora with culturally-matched, verified mental health professionals.",
};

export default function AboutPage() {
  return (
    <main>
      {/* HERO */}
      <section style={{ background: "var(--teal-700)" }} className="py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-serif text-5xl font-normal text-white mb-5 leading-tight">
            Mental health care that gets your culture
          </h1>
          <p className="text-lg leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
            We built AsianTherapist because finding a therapist who truly understands where you come from shouldn't be this hard.
          </p>
        </div>
      </section>

      {/* WHY WE EXIST */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-6" style={{ color: "var(--text-primary)" }}>Why we exist</h2>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            Across Asia and the global diaspora, millions of people struggle to find mental health support that speaks their language — literally and culturally. Concepts like family shame, collectivist pressure, immigration grief, and intergenerational trauma are often invisible to Western-trained therapists.
          </p>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            Too many people have sat across from a therapist who asked them to "set boundaries with family" without understanding that in many Asian cultures, the family unit is the foundation of identity — not a problem to be managed. Too many have explained the same cultural context over and over, session after session, paying for education instead of healing.
          </p>
          <p className="text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            AsianTherapist was built to change that. Every clinician on this platform shares the lived experience of being Asian — whether born in Kathmandu, raised in London, or practicing in Singapore. Cultural fluency isn't a bonus here. It's the baseline.
          </p>
        </div>
      </section>

      {/* FOUNDER */}
      <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-8" style={{ color: "var(--text-primary)" }}>Who's behind this</h2>
          <div className="flex flex-col sm:flex-row gap-8 items-start">
            <img
              src="/founder-damber-raj-bhatta.png"
              alt="Damber Raj Bhatta, psychologist and founder of AsianTherapist"
              className="w-36 h-36 rounded-2xl object-cover shrink-0"
              style={{ border: "1px solid var(--border)" }}
            />
            <div>
              <div className="font-serif text-xl mb-1" style={{ color: "var(--text-primary)" }}>Damber Raj Bhatta</div>
              <div className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>Psychologist · Founder, Bhatta Psychotherapy · Kathmandu, Nepal</div>
              <p className="text-base leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
                AsianTherapist was founded by Damber Raj Bhatta, a practicing psychologist and the founder of
                Bhatta Psychotherapy in Kathmandu. Working with Nepali clients at home and across the diaspora,
                he saw the same problem again and again: people searching for a therapist who wouldn't need
                their culture explained to them — and having nowhere to look.
              </p>
              <p className="text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                This directory is his answer: a single place where Asian patients anywhere in the world can find
                verified clinicians who share their language and lived experience, and where Asian clinicians
                can be found without paying referral fees.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-6" style={{ color: "var(--text-primary)" }}>How it works</h2>
          <div className="flex flex-col gap-6">
            {[
              { step: "01", title: "Every clinician is verified", body: "We manually review credentials, licenses, and degrees before any profile goes live. No self-reported profiles. No unverified listings." },
              { step: "02", title: "Search by what actually matters", body: "Filter by ethnicity, language spoken, session format, specialty, and location — not just by postcode. Find someone who understands your world." },
              { step: "03", title: "Contact directly — no middleman", body: "Patients connect with clinicians directly. We don't sit between you, take referral fees, or add delays to getting care." },
              { step: "04", title: "Ongoing quality review", body: "Verified patients can leave reviews. Flagged reviews go to moderation. We remove clinicians who don't maintain standards." },
            ].map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="font-serif text-2xl shrink-0 w-10" style={{ color: "var(--teal-500)" }}>{item.step}</div>
                <div>
                  <div className="font-medium mb-1" style={{ color: "var(--text-primary)" }}>{item.title}</div>
                  <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{item.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-screen-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-12 text-center" style={{ color: "var(--text-primary)" }}>What we stand for</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: "✓", title: "Verified only", body: "Every clinician submits credentials and is manually reviewed before going live. No self-reported profiles." },
              { icon: "🌏", title: "Cultural fluency first", body: "We match patients with clinicians who share their ethnicity, language, and lived experience — not just location." },
              { icon: "0%", title: "No referral fees", body: "We never take a cut of your sessions. Clinicians pay a flat listing fee. Patients search and connect for free." },
              { icon: "🔒", title: "Privacy by design", body: "Patients can inquire anonymously. We don't sell data or share your information with third parties." },
              { icon: "🌐", title: "Global reach", body: "From Kathmandu to Toronto to Melbourne — we cover {COUNTRIES.length} countries and the diaspora communities in between." },
              { icon: "❤️", title: "Community, not commerce", body: "We're building a platform that serves the Asian mental health community, not one that extracts value from it." },
            ].map((v) => (
              <div key={v.title} className="rounded-2xl border p-6" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                <div className="font-serif text-2xl mb-3" style={{ color: "var(--teal-700)" }}>{v.icon}</div>
                <div className="font-medium mb-2" style={{ color: "var(--text-primary)" }}>{v.title}</div>
                <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{v.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: "var(--teal-900)" }} className="py-12 px-6">
        <div className="max-w-screen-xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { num: `${COUNTRIES.length}`, label: "Countries covered" },
            { num: "32+", label: "Languages spoken" },
            { num: "100%", label: "Manually verified" },
            { num: "0%", label: "Referral fees" },
          ].map((s) => (
            <div key={s.label}>
              <div className="font-serif text-3xl text-white">{s.num}</div>
              <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center" style={{ background: "var(--ground)" }}>
        <div className="max-w-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-3" style={{ color: "var(--text-primary)" }}>Find your cultural match</h2>
          <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Search verified Asian therapists by language, ethnicity, and specialty.</p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/search" className="px-8 py-3.5 rounded-lg text-white font-medium text-sm no-underline" style={{ background: "var(--teal-700)" }}>
              Find a therapist
            </Link>
            <Link href="/for-clinicians" className="px-8 py-3.5 rounded-lg text-sm font-medium no-underline" style={{ background: "var(--teal-50)", color: "var(--teal-700)", border: "1px solid var(--teal-200)" }}>
              List your practice
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
