import Link from "next/link";
import type { Metadata } from "next";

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

      {/* MISSION */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-6" style={{ color: "var(--text-primary)" }}>Our mission</h2>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            Across Asia and the global diaspora, millions of people struggle to find mental health support that speaks their language — literally and culturally. Concepts like family shame, collectivist pressure, immigration grief, and intergenerational trauma are often invisible to Western-trained therapists.
          </p>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            AsianTherapist is a verified directory of Asian psychologists, psychiatrists, and counsellors who understand these experiences first-hand. We connect patients with clinicians who share their background, speak their language, and know their world.
          </p>
          <p className="text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Every clinician is manually verified. No fake profiles. No referral fees. Just the right match.
          </p>
        </div>
      </section>

      {/* VALUES */}
      <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-screen-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-12 text-center" style={{ color: "var(--text-primary)" }}>What we stand for</h2>
          <div className="grid grid-cols-3 gap-8">
            {[
              { icon: "✓", title: "Verified only", body: "Every clinician submits credentials and is manually reviewed before going live. No self-reported profiles." },
              { icon: "🌏", title: "Cultural fluency", body: "We match patients with clinicians who share their ethnicity, language, and lived experience — not just location." },
              { icon: "0%", title: "No referral fees", body: "We never take a cut of your sessions. Clinicians pay a flat listing fee. Patients search and book for free." },
            ].map((v) => (
              <div key={v.title} className="rounded-2xl border p-6" style={{ borderColor: "var(--border)", background: "var(--ground)" }}>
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
        <div className="max-w-screen-xl mx-auto grid grid-cols-4 gap-6 text-center">
          {[
            { num: "1,240+", label: "Verified clinicians" },
            { num: "48", label: "Countries" },
            { num: "32", label: "Languages" },
            { num: "8,900+", label: "Patients helped" },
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
          <div className="flex items-center justify-center gap-4">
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
