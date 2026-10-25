import Link from "next/link";
import type { Metadata } from "next";
import { COUNTRIES } from "@/lib/countries";

import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "About AsianTherapist — How We Verify Clinicians",
  description:
    "How AsianTherapist verifies licenses, why cultural match matters, and how patients search for Asian therapists for free — with no referral fees for clinicians.",
  pathname: "/about",
});

const PATIENT_STEPS = [
  {
    step: "01",
    title: "Every clinician is verified",
    body: "We manually review credentials, licenses, and degrees before any profile goes live. No self-reported profiles. No unverified listings.",
  },
  {
    step: "02",
    title: "Search by what actually matters",
    body: "Filter by ethnicity, language spoken, session format, specialty, and location — not just by postcode. Find someone who understands your world.",
  },
  {
    step: "03",
    title: "Contact directly — no middleman",
    body: "Patients connect with clinicians directly. We don't sit between you, take referral fees, or add delays to getting care.",
  },
  {
    step: "04",
    title: "Ongoing quality review",
    body: "Verified patients can leave reviews. Flagged reviews go to moderation. We remove clinicians who don't maintain standards.",
  },
];

const CLINICIAN_STEPS = [
  { step: "A", title: "Create your profile", body: "Sign up and add your bio, languages, specialties, and how patients can reach you." },
  { step: "B", title: "Submit credentials", body: "Upload license and degree documents. We verify manually — typically within 2–3 business days. See our verification checklist." },
  { step: "C", title: "Go live at no cost", body: "Your full listing appears in search and country pages. NPR 0 / $0 — not a trial, not a teaser tier." },
  { step: "D", title: "Patients contact you directly", body: "Enquiries go to you. We don't take a cut of your sessions or charge monthly rent for your name on a list." },
];

const FAQ = [
  {
    q: "Is listing really free forever?",
    a: "Yes. Full profile, verification badge, search visibility, and direct patient enquiries — at no listing fee. We mean forever, not \"free until we flip the switch.\"",
  },
  {
    q: "How is this different from commercial therapy directories?",
    a: "Many directories charge clinicians every month just to appear in search — sometimes little more than a name and a link — or use a free tier that later pushes paid upgrades. We don't charge listing fees or commissions on your clinical work. Patients find you; they contact you directly.",
  },
  {
    q: "Do you take a cut of session fees?",
    a: "No. We don't sit in the booking or payment flow and we don't take referral fees or commissions.",
  },
  {
    q: "How can you afford to stay free?",
    a: "The platform was built in-house by a practicing clinician, not bought from a SaaS vendor. Running costs are modest (hosting and essentials). There are no investors to pay back, so the goal is sustainability at low cost — not monetising your listing.",
  },
  {
    q: "Who verifies clinician credentials?",
    a: "Our team manually reviews licenses and degrees before a profile goes live. Listings are verified, not self-attested. See the Verification process page for the full checklist.",
  },
  {
    q: "Who is AsianTherapist for?",
    a: "Patients across Asia and the diaspora looking for culturally fluent care — and Asian psychologists, psychiatrists, and counsellors who want to be found without paying directory rent.",
  },
];

export default function AboutPage() {
  return (
    <main>
      {/* HERO */}
      <section style={{ background: "var(--teal-700)" }} className="py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <p
            className="text-xs font-medium tracking-widest uppercase mb-5"
            style={{ color: "rgba(255,255,255,0.65)" }}
          >
            For patients &amp; clinicians
          </p>
          <h1 className="font-serif text-5xl font-normal text-white mb-5 leading-tight">
            Mental health care that gets your culture — free to search, free to list
          </h1>
          <p className="text-lg leading-relaxed mb-10" style={{ color: "rgba(255,255,255,0.75)" }}>
            AsianTherapist connects patients with verified Asian therapists worldwide. Fellow clinicians can list a
            full profile here forever at no cost — built as an alternative to paid listing sites that charge monthly
            just to show your name.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/search"
              className="px-8 py-3.5 rounded-lg text-white font-medium text-sm no-underline"
              style={{ background: "var(--saffron)" }}
            >
              Find a therapist
            </Link>
            <Link
              href="/signup/clinician"
              className="px-8 py-3.5 rounded-lg text-sm font-medium no-underline"
              style={{ background: "rgba(255,255,255,0.12)", color: "white" }}
            >
              List your practice free — forever
            </Link>
          </div>
        </div>
      </section>

      {/* FREE FOREVER */}
      <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-6" style={{ color: "var(--text-primary)" }}>
            Why listing is free forever
          </h2>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            Commercial directories often work like this: a low-friction signup, a basic line in search, then a monthly
            fee if you want a real profile — or a commission if patients come through their funnel. That model treats
            clinicians as inventory, not colleagues.
          </p>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            AsianTherapist was built for fellow clinicians who already carry the cost of training, licensing, and
            running a practice. You shouldn&apos;t also pay recurring rent just to be discoverable by patients who are
            specifically looking for Asian and diaspora-affirming care.
          </p>
          <p className="text-base leading-relaxed mb-8" style={{ color: "var(--text-secondary)" }}>
            Because the platform was designed and built in-house, ongoing costs stay small. The point isn&apos;t to
            extract value from mental health care — it&apos;s to give the community a directory that stays useful without
            a paywall on your name.
          </p>
          <div
            className="rounded-2xl border p-6"
            style={{ borderColor: "var(--teal-200)", background: "var(--teal-50)" }}
          >
            <div className="font-medium mb-2" style={{ color: "var(--link)" }}>
              Clinician pledge
            </div>
            <p className="text-sm leading-relaxed m-0" style={{ color: "var(--text-secondary)" }}>
              Basic listing and search visibility stay free. Optional Featured placement may be offered for clinicians
              who want extra reach — it is never required to be found. If anything material ever changed, it would be
              stated here clearly — not sprung through a surprise paywall.
            </p>
          </div>
        </div>
      </section>

      {/* WHY WE EXIST */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-6" style={{ color: "var(--text-primary)" }}>
            Why we exist
          </h2>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            Across Asia and the global diaspora, millions of people struggle to find mental health support that speaks
            their language — literally and culturally. Concepts like family shame, collectivist pressure, immigration
            grief, and intergenerational trauma are often invisible to Western-trained therapists.
          </p>
          <p className="text-base leading-relaxed mb-5" style={{ color: "var(--text-secondary)" }}>
            Too many people have sat across from a therapist who asked them to &quot;set boundaries with family&quot;
            without understanding that in many Asian cultures, the family unit is the foundation of identity — not a
            problem to be managed. Too many have explained the same cultural context over and over, session after
            session, paying for education instead of healing.
          </p>
          <p className="text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            AsianTherapist was built to change that. Every clinician here shares the lived experience of being Asian —
            whether born in Kathmandu, raised in London, or practicing in Singapore. Cultural fluency isn&apos;t a bonus
            here. It&apos;s the baseline — and the clinicians who provide that care deserve a directory that
            doesn&apos;t charge them monthly for the privilege of being found.
          </p>
        </div>
      </section>

      {/* FOUNDER (anonymous) */}
      <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-6" style={{ color: "var(--text-primary)" }}>
            Who&apos;s behind this
          </h2>
          <p className="text-base leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
            AsianTherapist was created by a practicing Asian psychologist working in South Asia. Day to day in clinic
            — and with diaspora clients online — the same pattern kept appearing: people searching for someone who
            wouldn&apos;t need their culture explained, and clinicians who wanted to be found without feeding another
            subscription directory.
          </p>
          <p className="text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            With the skills to build the product directly, the directory could stay lean: no enterprise software stack,
            no growth-at-all-costs playbook. That&apos;s what makes free forever realistic — not a marketing line.
            It&apos;s run by clinicians, for clinicians and the patients they serve — not by a tech company mining
            mental health for listing revenue.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-2" style={{ color: "var(--text-primary)" }}>
            How it works
          </h2>
          <p className="text-sm mb-10" style={{ color: "var(--text-muted)" }}>
            For patients and for clinicians listing a practice
          </p>

          <h3 className="text-sm font-medium tracking-wide uppercase mb-5" style={{ color: "var(--link)" }}>
            For patients
          </h3>
          <div className="flex flex-col gap-6 mb-14">
            {PATIENT_STEPS.map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="font-serif text-2xl shrink-0 w-10" style={{ color: "var(--teal-500)" }}>
                  {item.step}
                </div>
                <div>
                  <div className="font-medium mb-1" style={{ color: "var(--text-primary)" }}>
                    {item.title}
                  </div>
                  <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {item.body}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h3 className="text-sm font-medium tracking-wide uppercase mb-5" style={{ color: "var(--link)" }}>
            For clinicians
          </h3>
          <div className="flex flex-col gap-6">
            {CLINICIAN_STEPS.map((item) => (
              <div key={item.step} className="flex gap-6 items-start">
                <div className="font-serif text-2xl shrink-0 w-10" style={{ color: "var(--saffron)" }}>
                  {item.step}
                </div>
                <div>
                  <div className="font-medium mb-1" style={{ color: "var(--text-primary)" }}>
                    {item.title}
                  </div>
                  <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                    {item.body}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-screen-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-12 text-center" style={{ color: "var(--text-primary)" }}>
            What we stand for
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "∞",
                title: "Free forever",
                body: "Full listing at NPR 0 / $0 — not a trial tier. No monthly fee to keep your profile visible.",
              },
              {
                icon: "✓",
                title: "Verified only",
                body: "Every clinician submits credentials and is manually reviewed before going live. No self-reported profiles.",
              },
              {
                icon: "🌏",
                title: "Cultural fluency first",
                body: "We match patients with clinicians who share ethnicity, language, and lived experience — not just location.",
              },
              {
                icon: "0%",
                title: "No referral fees",
                body: "We never take a cut of your sessions. Patients search and connect free; clinicians aren't taxed for being listed.",
              },
              {
                icon: "🔒",
                title: "Privacy by design",
                body: "Patients can inquire anonymously. We don't sell data or share your information with third parties.",
              },
              {
                icon: "🌐",
                title: "Global reach",
                body: `From Kathmandu to Toronto to Melbourne — we cover ${COUNTRIES.length} countries and the diaspora communities in between.`,
              },
              {
                icon: "❤️",
                title: "Community, not commerce",
                body: "We're not a listing marketplace charging rent on your name. The directory serves the Asian mental health community.",
              },
            ].map((v) => (
              <div
                key={v.title}
                className="rounded-2xl border p-6"
                style={{ borderColor: "var(--border)", background: "var(--ground)" }}
              >
                <div className="font-serif text-2xl mb-3" style={{ color: "var(--link)" }}>
                  {v.icon}
                </div>
                <div className="font-medium mb-2" style={{ color: "var(--text-primary)" }}>
                  {v.title}
                </div>
                <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {v.body}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section style={{ background: "var(--brand-deep)" }} className="py-12 px-6">
        <div className="max-w-screen-xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          {[
            { num: `${COUNTRIES.length}`, label: "Countries covered" },
            { num: "32+", label: "Languages spoken" },
            { num: "100%", label: "Manually verified" },
            { num: "NPR 0", label: "Listing fee forever" },
            { num: "0%", label: "Referral fees" },
          ].map((s) => (
            <div key={s.label}>
              <div className="font-serif text-3xl text-white">{s.num}</div>
              <div className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.55)" }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-3xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-3 text-center" style={{ color: "var(--text-primary)" }}>
            FAQ
          </h2>
          <p className="text-sm text-center mb-10" style={{ color: "var(--text-muted)" }}>
            Common questions from patients and clinicians
          </p>
          <div className="flex flex-col gap-4">
            {FAQ.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border p-5"
                style={{ borderColor: "var(--border)", background: "var(--surface)" }}
              >
                <div className="font-medium mb-2 text-sm" style={{ color: "var(--text-primary)" }}>
                  {item.q}
                </div>
                <p className="text-sm leading-relaxed m-0" style={{ color: "var(--text-muted)" }}>
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center" style={{ background: "var(--surface)" }}>
        <div className="max-w-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal mb-3" style={{ color: "var(--text-primary)" }}>
            Patients search free. Clinicians list free.
          </h2>
          <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>
            Find culturally matched care — or join fellow clinicians already on the directory.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/search"
              className="px-8 py-3.5 rounded-lg text-white font-medium text-sm no-underline"
              style={{ background: "var(--teal-700)" }}
            >
              Find a therapist
            </Link>
            <Link
              href="/signup/clinician"
              className="px-8 py-3.5 rounded-lg text-sm font-medium no-underline"
              style={{ background: "var(--teal-50)", color: "var(--on-accent-soft)", border: "1px solid var(--border)" }}
            >
              List your practice free — forever
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
