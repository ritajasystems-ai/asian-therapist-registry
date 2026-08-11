import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing — AsianTherapist",
  description: "Free to browse. Simple plans for clinicians who want more visibility.",
};

const plans = [
  {
    name: "Free",
    price: "NPR 0",
    period: "forever",
    tagline: "List your practice at no cost.",
    features: [
      "Basic profile with bio & specialties",
      "Visible in directory search",
      "Patients can send enquiries",
      "1 country listing",
    ],
    cta: "Get started free",
    href: "/signup/clinician",
    highlight: false,
  },
  {
    name: "Professional",
    price: "NPR 999",
    period: "per month",
    tagline: "Built for clinicians actively growing their practice.",
    features: [
      "Everything in Free",
      "Professional photo on profile",
      "LinkedIn, YouTube & TikTok links",
      "Up to 5 countries listed",
      "Priority placement in search",
      "Review badge on profile",
      "Monthly performance stats",
    ],
    cta: "Upgrade to Professional",
    href: "mailto:support@asiantherapist.app?subject=Upgrade%20to%20Professional&body=Hi%2C%20I%20would%20like%20to%20upgrade%20my%20listing%20to%20Professional%20plan.",
    newCta: "New? Sign up free",
    newHref: "/signup/clinician?plan=professional",
    highlight: true,
  },
  {
    name: "Featured",
    price: "NPR 2,499",
    period: "per month",
    tagline: "Maximum visibility across the directory.",
    features: [
      "Everything in Professional",
      "Featured in homepage spotlight",
      "Featured in search sidebar",
      "Global / all-countries listing",
      "Verified badge on profile",
      "Priority support",
      "Quarterly profile review call",
    ],
    cta: "Upgrade to Featured",
    href: "mailto:support@asiantherapist.app?subject=Upgrade%20to%20Featured&body=Hi%2C%20I%20would%20like%20to%20upgrade%20my%20listing%20to%20Featured%20plan.",
    newCta: "New? Sign up free",
    newHref: "/signup/clinician?plan=featured",
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "var(--teal-500)" }}>
          Pricing
        </p>
        <h1 className="font-serif text-4xl font-normal mb-4" style={{ color: "var(--text-primary)" }}>
          Simple, transparent plans
        </h1>
        <p className="text-base max-w-xl mx-auto" style={{ color: "var(--text-muted)" }}>
          Free to browse for patients. Free to list for clinicians. Upgrade when you want more visibility.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 items-start">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className="rounded-2xl border overflow-hidden flex flex-col"
            style={{
              background: plan.highlight ? "var(--teal-700)" : "var(--surface)",
              borderColor: plan.highlight ? "transparent" : "var(--border)",
            }}
          >
            <div className="p-6 flex-1">
              <div
                className="text-xs font-medium uppercase tracking-wider mb-1"
                style={{ color: plan.highlight ? "rgba(255,255,255,0.6)" : "var(--teal-500)" }}
              >
                {plan.name}
              </div>
              <div className="flex items-baseline gap-1 mb-1">
                <span
                  className="font-serif text-3xl"
                  style={{ color: plan.highlight ? "#fff" : "var(--text-primary)" }}
                >
                  {plan.price}
                </span>
                <span className="text-sm" style={{ color: plan.highlight ? "rgba(255,255,255,0.6)" : "var(--text-muted)" }}>
                  /{plan.period}
                </span>
              </div>
              <p
                className="text-sm mb-6 leading-snug"
                style={{ color: plan.highlight ? "rgba(255,255,255,0.75)" : "var(--text-muted)" }}
              >
                {plan.tagline}
              </p>
              <ul className="space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <span
                      className="mt-0.5 shrink-0"
                      style={{ color: plan.highlight ? "var(--saffron)" : "var(--teal-500)" }}
                    >
                      ✓
                    </span>
                    <span style={{ color: plan.highlight ? "rgba(255,255,255,0.85)" : "var(--text-primary)" }}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-6 pt-0 flex flex-col gap-2">
              <Link
                href={plan.href}
                className="block w-full text-center text-sm font-medium py-3 rounded-xl no-underline transition-opacity hover:opacity-90"
                style={{
                  background: plan.highlight ? "var(--saffron)" : "transparent",
                  color: plan.highlight ? "#fff" : "var(--teal-500)",
                  border: plan.highlight ? "none" : "1.5px solid var(--teal-500)",
                }}
              >
                {plan.cta}
              </Link>
              {"newHref" in plan && (
                <Link
                  href={(plan as any).newHref}
                  className="block w-full text-center text-xs py-2 rounded-xl no-underline"
                  style={{ color: plan.highlight ? "rgba(255,255,255,0.55)" : "var(--text-muted)" }}
                >
                  {(plan as any).newCta}
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border p-6 text-center" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        <p className="text-sm mb-1" style={{ color: "var(--text-primary)" }}>
          <strong>Patients browse for free — always.</strong>
        </p>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          No fees, no sign-up required to search and contact a therapist. Pricing above applies to clinician listings only.
        </p>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Questions?{" "}
          <a href="mailto:support@asiantherapist.app" style={{ color: "var(--teal-500)" }}>
            support@asiantherapist.app
          </a>
        </p>
      </div>
    </main>
  );
}
