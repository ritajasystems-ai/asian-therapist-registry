import Link from "next/link";

const patientLinks: [string, string][] = [
  ["Find a therapist", "/therapists"],
  ["How it works", "/about"],
  ["Patient reviews", "/search"],
  ["Crisis resources", "/blog/mental-health-crisis-resources-asia"],
  ["FAQ", "/about#faq"],
];

const clinicianLinks: [string, string][] = [
  ["List your practice", "/signup/clinician"],
  ["Pricing plans", "/pricing"],
  ["Verification process", "/for-clinicians"],
  ["Clinician login", "/login"],
];

const companyLinks: [string, string][] = [
  ["About us", "/about"],
  ["Our mission", "/about"],
  ["Blog", "/blog"],
  ["Contact", "mailto:hello@asiantherapist.app"],
  ["Press", "mailto:hello@asiantherapist.app"],
];

export default function Footer() {
  return (
    <footer style={{ background: "var(--teal-900)", color: "rgba(255,255,255,0.65)" }} className="mt-auto">
      <div className="max-w-screen-xl mx-auto px-6 py-12 grid grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-base" style={{ background: "var(--saffron)" }}>
              🌏
            </div>
            <span className="font-serif text-lg text-white">AsianTherapist</span>
          </div>
          <p className="text-sm leading-relaxed max-w-56">
            Asia&apos;s trusted directory for culturally-informed mental health care. Connecting patients with verified Asian clinicians worldwide.
          </p>
        </div>

        {/* For patients */}
        <div>
          <h4 className="text-xs font-medium text-white uppercase tracking-widest mb-4">For patients</h4>
          <div className="flex flex-col gap-2">
            {patientLinks.map(([label, href]) => (
              <Link key={label} href={href} className="text-sm hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.6)" }}>{label}</Link>
            ))}
          </div>
        </div>

        {/* For clinicians */}
        <div>
          <h4 className="text-xs font-medium text-white uppercase tracking-widest mb-4">For clinicians</h4>
          <div className="flex flex-col gap-2">
            {clinicianLinks.map(([label, href]) => (
              <Link key={label} href={href} className="text-sm hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.6)" }}>{label}</Link>
            ))}
          </div>
        </div>

        {/* Company */}
        <div>
          <h4 className="text-xs font-medium text-white uppercase tracking-widest mb-4">Company</h4>
          <div className="flex flex-col gap-2">
            {companyLinks.map(([label, href]) => (
              <Link key={label} href={href} className="text-sm hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.6)" }}>{label}</Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t px-6 py-5 max-w-screen-xl mx-auto flex justify-between items-center text-xs" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <span>© 2026 AsianTherapist · Built with care for the Asian community</span>
        <div className="flex gap-5">
          <Link href="/privacy" className="hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.45)" }}>Privacy policy</Link>
          <Link href="/terms" className="hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.45)" }}>Terms of use</Link>
          <Link href="/about" className="hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.45)" }}>Cookie settings</Link>
        </div>
      </div>
    </footer>
  );
}
