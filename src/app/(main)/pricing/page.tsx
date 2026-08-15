import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import UpgradeRequestButton from "@/components/UpgradeRequestButton";

export const metadata: Metadata = {
  title: "Pricing — AsianTherapist",
  description: "Free to browse. Simple plans for clinicians who want more visibility.",
};

const PLANS = [
  {
    key: "free",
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
    highlight: false,
  },
  {
    key: "professional",
    name: "Professional",
    price: "NPR 999",
    usd: "≈ US$7.50/mo",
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
    highlight: true,
  },
  {
    key: "featured",
    name: "Featured",
    price: "NPR 2,499",
    usd: "≈ US$19/mo",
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
    highlight: false,
  },
];

// tier rank: higher = better
const TIER_RANK: Record<string, number> = { free: 0, professional: 1, featured: 2 };

export default async function PricingPage() {
  // Try to get logged-in clinician's current tier
  let currentTier: string | null = null;
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.email) {
      const admin = getAdminSupabase();
      const { data: c } = await admin
        .from("clinicians")
        .select("subscription_tier")
        .eq("email", user.email)
        .single();
      if (c) currentTier = c.subscription_tier;
    }
  } catch { /* not logged in — show generic pricing */ }

  const isFeatured = currentTier === "featured";

  return (
    <main className="max-w-5xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <p className="text-xs tracking-widest uppercase mb-3" style={{ color: "var(--teal-500)" }}>
          Pricing
        </p>
        <h1 className="font-serif text-4xl font-normal mb-4" style={{ color: "var(--text-primary)" }}>
          Simple, transparent plans
        </h1>
        {currentTier ? (
          <p className="text-base max-w-xl mx-auto" style={{ color: "var(--text-muted)" }}>
            You&apos;re currently on the{" "}
            <strong style={{ color: "var(--text-primary)", textTransform: "capitalize" }}>{currentTier}</strong> plan.
            {isFeatured ? " You're on our top tier — thank you!" : " Upgrade anytime for more visibility."}
          </p>
        ) : (
          <p className="text-base max-w-xl mx-auto" style={{ color: "var(--text-muted)" }}>
            Free to browse for patients. Free to list for clinicians. Upgrade when you want more visibility.
          </p>
        )}
      </div>

      {/* If on Featured, show a "you're maxed out" banner instead of cards */}
      {isFeatured ? (
        <div className="rounded-2xl border p-10 text-center" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          <div className="text-4xl mb-4">🌟</div>
          <h2 className="font-serif text-2xl font-normal mb-3" style={{ color: "var(--text-primary)" }}>You&apos;re on Featured</h2>
          <p className="text-sm max-w-md mx-auto mb-6" style={{ color: "var(--text-muted)" }}>
            Featured is our highest tier. Your profile is already at the top of search results with all premium features enabled.
          </p>
          <Link href="/dashboard/clinician" className="inline-block px-6 py-3 rounded-xl no-underline text-sm font-medium" style={{ background: "var(--teal-700)", color: "#fff" }}>
            Back to dashboard →
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6 items-start">
          {PLANS.map((plan) => {
            const isCurrent = currentTier === plan.key;
            const isUpgrade = currentTier ? TIER_RANK[plan.key] > TIER_RANK[currentTier] : plan.key !== "free";
            const isDowngrade = currentTier ? TIER_RANK[plan.key] < TIER_RANK[currentTier] : false;

            // CTA label and href
            let ctaLabel = "Get started free";
            let ctaHref = "/signup/clinician";
            let ctaIsMailto = false;

            if (isCurrent) {
              ctaLabel = "✓ Current plan";
              ctaHref = "/dashboard/clinician";
            } else if (isUpgrade && currentTier) {
              ctaLabel = `Upgrade to ${plan.name}`;
              ctaHref = `mailto:support@asiantherapist.app?subject=Upgrade%20to%20${encodeURIComponent(plan.name)}&body=Hi%2C%20I%20would%20like%20to%20upgrade%20my%20listing%20to%20the%20${encodeURIComponent(plan.name)}%20plan.%20My%20email%3A%20`;
              ctaIsMailto = true;
            } else if (isUpgrade && !currentTier) {
              ctaLabel = `Get ${plan.name}`;
              ctaHref = `/signup/clinician?plan=${plan.key}`;
            } else if (isDowngrade) {
              ctaLabel = "Contact support";
              ctaHref = "mailto:support@asiantherapist.app?subject=Plan%20change%20request";
              ctaIsMailto = true;
            }

            return (
              <div
                key={plan.key}
                className="rounded-2xl border overflow-hidden flex flex-col"
                style={{
                  background: plan.highlight ? "var(--teal-700)" : "var(--surface)",
                  borderColor: isCurrent ? "var(--saffron)" : plan.highlight ? "transparent" : "var(--border)",
                  boxShadow: isCurrent ? "0 0 0 2px var(--saffron)" : "none",
                }}
              >
                <div className="p-6 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="text-xs font-medium uppercase tracking-wider" style={{ color: plan.highlight ? "rgba(255,255,255,0.6)" : "var(--teal-500)" }}>
                      {plan.name}
                    </div>
                    {isCurrent && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold" style={{ background: "var(--saffron)", color: "#fff" }}>
                        Your plan
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className="font-serif text-3xl" style={{ color: plan.highlight ? "#fff" : "var(--text-primary)" }}>
                      {plan.price}
                    </span>
                    <span className="text-sm" style={{ color: plan.highlight ? "rgba(255,255,255,0.6)" : "var(--text-muted)" }}>
                      /{plan.period}
                    </span>
                  </div>
                  {"usd" in plan && plan.usd && (
                    <div className="text-xs mb-1" style={{ color: plan.highlight ? "rgba(255,255,255,0.55)" : "var(--text-muted)" }}>
                      {plan.usd} — billed in NPR or local equivalent
                    </div>
                  )}
                  <p className="text-sm mb-6 leading-snug" style={{ color: plan.highlight ? "rgba(255,255,255,0.75)" : "var(--text-muted)" }}>
                    {plan.tagline}
                  </p>
                  <ul className="space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <span className="mt-0.5 shrink-0" style={{ color: plan.highlight ? "var(--saffron)" : "var(--teal-500)" }}>✓</span>
                        <span style={{ color: plan.highlight ? "rgba(255,255,255,0.85)" : "var(--text-primary)" }}>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-6 pt-0 flex flex-col gap-2">
                  {isUpgrade && currentTier ? (
                    <UpgradeRequestButton
                      tier={plan.key}
                      label={`Upgrade to ${plan.name}`}
                      highlight={plan.highlight}
                    />
                  ) : (
                    <Link
                      href={ctaHref}
                      className="block w-full text-center text-sm font-medium py-3 rounded-xl no-underline transition-opacity hover:opacity-90"
                      style={{
                        background: isCurrent
                          ? "transparent"
                          : plan.highlight
                          ? "var(--saffron)"
                          : "transparent",
                        color: isCurrent
                          ? "var(--text-muted)"
                          : plan.highlight
                          ? "#fff"
                          : "var(--teal-500)",
                        border: isCurrent
                          ? "1.5px solid var(--border)"
                          : plan.highlight
                          ? "none"
                          : "1.5px solid var(--teal-500)",
                        cursor: isCurrent ? "default" : "pointer",
                      }}
                    >
                      {ctaLabel}
                    </Link>
                  )}
                  {!currentTier && plan.key !== "free" && (
                    <Link href="/signup/clinician" className="block w-full text-center text-xs py-2 rounded-xl no-underline" style={{ color: plan.highlight ? "rgba(255,255,255,0.55)" : "var(--text-muted)" }}>
                      New? Sign up free
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
