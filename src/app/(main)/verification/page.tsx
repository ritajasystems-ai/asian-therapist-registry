import Link from "next/link";
import type { Metadata } from "next";

import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Clinician Verification — License & Credential Review",
  description:
    "Step-by-step: how AsianTherapist manually reviews licenses, degrees, and identity before a therapist profile goes live with a verified badge.",
  pathname: "/verification",
});

const CHECKLIST = [
  {
    title: "Professional identity",
    body: "Legal name matches registration documents. Profile photo is a clear headshot of the listed clinician.",
  },
  {
    title: "License or registration",
    body: "Valid license, registration, or council membership number for the jurisdiction where they practise (psychology, psychiatry, or counselling as applicable).",
  },
  {
    title: "Qualifications",
    body: "Degree or training certificates relevant to the listed clinician type (e.g. MA/MPhil in Psychology, MD Psychiatry).",
  },
  {
    title: "Listing accuracy",
    body: "Bio, specialties, languages, session formats, and countries served reflect actual practice. Misleading claims are grounds for removal.",
  },
];

const NOT_VERIFIED = [
  "AsianTherapist does not employ clinicians and is not a party to your care.",
  "Verified means we reviewed submitted credentials — not a guarantee of fit, outcome, or ongoing compliance in every jurisdiction.",
  "We do not provide emergency or crisis services. Use local emergency services or the helplines on our crisis guide.",
  "Cross-border telehealth may be restricted by law. Patients and clinicians are responsible for confirming care is lawful where sessions occur.",
];

export default function VerificationPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-12 md:py-16">
      <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "var(--teal-500)" }}>
        Trust &amp; safety
      </p>
      <h1 className="font-serif text-3xl md:text-4xl font-normal mb-4" style={{ color: "var(--text-primary)" }}>
        How verification works
      </h1>
      <p className="text-base leading-relaxed mb-8" style={{ color: "var(--text-secondary)" }}>
        Every profile marked <strong>Verified</strong> has been manually reviewed by our team before it appears in patient
        search. Self-reported listings without review are not published as verified directory entries.
      </p>

      <section className="mb-10">
        <h2 className="font-serif text-xl font-normal mb-4" style={{ color: "var(--text-primary)" }}>
          What we check
        </h2>
        <ol className="flex flex-col gap-4 m-0 p-0 list-none">
          {CHECKLIST.map((item, i) => (
            <li
              key={item.title}
              className="rounded-xl border p-5 flex gap-4"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            >
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-sm font-semibold"
                style={{ background: "var(--teal-50)", color: "var(--on-accent-soft)" }}
              >
                {i + 1}
              </span>
              <div>
                <div className="font-medium text-sm mb-1" style={{ color: "var(--text-primary)" }}>
                  {item.title}
                </div>
                <p className="text-sm leading-relaxed m-0" style={{ color: "var(--text-secondary)" }}>
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mb-10">
        <h2 className="font-serif text-xl font-normal mb-3" style={{ color: "var(--text-primary)" }}>
          Timeline
        </h2>
        <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--text-secondary)" }}>
          You can complete your profile and upload credentials in about <strong>5–10 minutes</strong>. Our team typically
          completes manual review within <strong>2–3 business days</strong> (often sooner). You&apos;ll receive email when
          your status changes. Until then, your listing is not shown as verified in public search.
        </p>
      </section>

      <section
        className="rounded-2xl border p-6 mb-10"
        style={{ borderColor: "var(--border)", background: "var(--ground)" }}
      >
        <h2 className="font-serif text-lg font-normal mb-3" style={{ color: "var(--text-primary)" }}>
          What Verified does <em>not</em> mean
        </h2>
        <ul className="text-sm leading-relaxed space-y-2 m-0 pl-5" style={{ color: "var(--text-secondary)" }}>
          {NOT_VERIFIED.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/signup/clinician"
          className="inline-block px-5 py-2.5 rounded-lg text-sm font-medium text-white no-underline"
          style={{ background: "var(--teal-700)" }}
        >
          List your practice →
        </Link>
        <Link href="/for-clinicians" className="inline-block px-5 py-2.5 rounded-lg text-sm no-underline border" style={{ borderColor: "var(--border)", color: "var(--link)" }}>
          For clinicians overview
        </Link>
        <Link href="/terms" className="inline-block px-5 py-2.5 rounded-lg text-sm no-underline" style={{ color: "var(--text-muted)" }}>
          Terms of use
        </Link>
      </div>
    </main>
  );
}
