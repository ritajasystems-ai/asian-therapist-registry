import Link from "next/link";
import type { Metadata } from "next";
import {
  CLINICIAN_LISTING_FREE,
  CLINICIAN_OPTIONAL_UPGRADE,
  CLINICIAN_VERIFY_TIMELINE,
  DIRECTORY_SCALE_LINE,
} from "@/lib/marketing-copy";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "For Clinicians — Free Directory Listing",
  description:
    "Psychologists and psychiatrists: list your practice free on AsianTherapist. Full profile, verified badge, patient enquiries — no monthly fees or session commission.",
  pathname: "/for-clinicians",
});

const plans = [
  {
    name: "Free forever",
    price: "NPR 0",
    period: "forever",
    features: [
      "Full profile — bio, photo, specialties, languages",
      "Verified badge after credential check",
      "Listed in search & your country page",
      "Patients contact you directly — no middleman",
      "Instant email alerts for new enquiries",
      "AI-ready structured profile (see below)",
    ],
    cta: "Create your free listing",
    href: "/signup/clinician",
    featured: true,
  },
];

const steps = [
  { n: "1", title: "Create your account", body: "Sign up with your work email. Takes 2 minutes." },
  { n: "2", title: "Build your profile", body: "Add your bio, languages, specialties, and session formats." },
  { n: "3", title: "Submit credentials", body: "Upload your license and degree. We manually verify (typically 2–3 business days)." },
  { n: "4", title: "Go live", body: "Your profile is published and patients can find and contact you." },
];

export default function ForCliniciansPage() {
  return (
    <main>
      {/* HERO */}
      <section style={{ background: "var(--teal-700)" }} className="py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="inline-block text-xs font-medium tracking-widest uppercase px-3 py-1 rounded-full mb-6" style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)" }}>
            For psychologists &amp; psychiatrists
          </div>
          <h1 className="font-serif text-5xl font-normal text-white mb-5 leading-tight">
            Reach patients who are looking for someone like you
          </h1>
          <p className="text-lg mb-10 leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
            {DIRECTORY_SCALE_LINE} {CLINICIAN_LISTING_FREE} {CLINICIAN_OPTIONAL_UPGRADE}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/signup/clinician" className="px-8 py-3.5 rounded-lg text-white font-medium text-sm no-underline" style={{ background: "var(--saffron)" }}>
              List your practice free →
            </Link>
            <Link href="/resources" className="px-8 py-3.5 rounded-lg text-sm no-underline" style={{ background: "rgba(255,255,255,0.12)", color: "white" }}>
              Free resource library
            </Link>
            <Link href="/search" className="px-8 py-3.5 rounded-lg text-sm no-underline" style={{ background: "rgba(255,255,255,0.12)", color: "white" }}>
              See how profiles look
            </Link>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: "var(--brand-deep)" }} className="py-8 px-6">
        <div className="max-w-screen-xl mx-auto grid grid-cols-4 gap-6 text-center">
          {[
            { num: "Asia+", label: "Diaspora focus" },
            { num: "32", label: "Languages supported" },
            { num: "0%", label: "Referral commission" },
            { num: "2–3d", label: "Typical verification" },
          ].map((s) => (
            <div key={s.label}>
              <div className="font-serif text-3xl text-white">{s.num}</div>
              <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-screen-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-2 text-center" style={{ color: "var(--text-primary)" }}>How it works</h2>
          <p className="text-sm text-center mb-12" style={{ color: "var(--text-muted)" }}>You're live in under 48 hours</p>
          <div className="grid grid-cols-4 gap-8">
            {steps.map((s) => (
              <div key={s.n} className="text-center">
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-serif text-xl text-white mx-auto mb-4" style={{ background: "var(--teal-700)" }}>{s.n}</div>
                <div className="font-medium mb-2" style={{ color: "var(--text-primary)" }}>{s.title}</div>
                <div className="text-sm" style={{ color: "var(--text-muted)" }}>{s.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI VISIBILITY */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-3xl mx-auto text-center">
          <div className="text-xs font-medium tracking-wider uppercase mb-3" style={{ color: "var(--saffron)" }}>New — AI discoverability</div>
          <h2 className="font-serif text-2xl font-normal mb-4" style={{ color: "var(--text-primary)" }}>
            Built to be found by AI assistants
          </h2>
          <p className="text-base leading-relaxed mb-10" style={{ color: "var(--text-secondary)" }}>
            When people ask ChatGPT, Gemini, Claude or Perplexity to recommend a therapist in their
            city or language, those assistants read structured, crawlable directories. Every profile on
            AsianTherapist is engineered for exactly that.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
            {[
              { icon: "🗂️", title: "Structured profile data", body: "Your credentials, languages, specialties, city and fees are published in the machine-readable schema AI assistants and search engines rely on." },
              { icon: "🤖", title: "Open to AI crawlers", body: "We explicitly welcome the crawlers behind ChatGPT, Gemini, Claude and Perplexity, and list every verified profile in our sitemap so they can find you." },
              { icon: "📍", title: "Found by location & language", body: "Country, city and language pages are structured so an AI asked for \"a Nepali-speaking therapist in Kathmandu\" can surface your profile." },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border p-5" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="font-medium mb-1 text-sm" style={{ color: "var(--text-primary)" }}>{f.title}</div>
                <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{f.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-screen-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-2 text-center" style={{ color: "var(--text-primary)" }}>Free. Forever.</h2>
          <p className="text-sm text-center mb-12" style={{ color: "var(--text-muted)" }}>No listing fees. No referral fees. No hidden charges. This is a directory built by clinicians, for clinicians.</p>
          <div className="grid grid-cols-1 gap-6 max-w-md mx-auto">
            {plans.map((p) => (
              <div key={p.name} className="rounded-2xl border p-6 flex flex-col"
                style={{
                  background: p.featured ? "var(--teal-700)" : "var(--surface)",
                  borderColor: p.featured ? "var(--teal-700)" : "var(--border)",
                }}>
                {p.featured && <div className="text-xs font-medium tracking-wider uppercase mb-3" style={{ color: "var(--saffron)" }}>⭐ Most popular</div>}
                <div className="font-serif text-xl mb-1" style={{ color: p.featured ? "white" : "var(--text-primary)" }}>{p.name}</div>
                <div className="mb-4">
                  <span className="font-serif text-3xl" style={{ color: p.featured ? "white" : "var(--text-primary)" }}>{p.price}</span>
                  <span className="text-sm ml-1" style={{ color: p.featured ? "rgba(255,255,255,0.6)" : "var(--text-muted)" }}>/ {p.period}</span>
                </div>
                <ul className="flex flex-col gap-2 mb-6 flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm" style={{ color: p.featured ? "rgba(255,255,255,0.85)" : "var(--text-secondary)" }}>
                      <span style={{ color: p.featured ? "var(--saffron)" : "var(--teal-500)" }}>✓</span> {f}
                    </li>
                  ))}
                </ul>
                <Link href={p.href} className="block text-center py-2.5 rounded-lg text-sm font-medium no-underline"
                  style={p.featured
                    ? { background: "var(--saffron)", color: "white" }
                    : { background: "var(--teal-50)", color: "var(--on-accent-soft)", border: "1px solid var(--teal-200)" }}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center" style={{ background: "var(--teal-700)" }}>
        <div className="max-w-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal text-white mb-3">Ready to grow your practice?</h2>
          <p className="text-sm mb-8 leading-relaxed" style={{ color: "rgba(255,255,255,0.7)" }}>
            Be among the founding clinicians on Asia&apos;s dedicated therapist directory — early profiles get the most visibility.
          </p>
          <Link href="/signup/clinician" className="inline-block px-8 py-3.5 rounded-lg text-white font-medium text-sm no-underline" style={{ background: "var(--saffron)" }}>
            Create your free listing →
          </Link>
        </div>
      </section>
    </main>
  );
}
