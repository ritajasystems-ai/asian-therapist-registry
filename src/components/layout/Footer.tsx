import Link from "next/link";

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
            Asia's trusted directory for culturally-informed mental health care. Connecting patients with verified Asian clinicians worldwide.
          </p>
        </div>

        {/* For patients */}
        <div>
          <h4 className="text-xs font-medium text-white uppercase tracking-widest mb-4">For patients</h4>
          <div className="flex flex-col gap-2">
            {["Find a therapist", "How it works", "Patient reviews", "Crisis resources", "FAQ"].map((l) => (
              <Link key={l} href="#" className="text-sm hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.6)" }}>{l}</Link>
            ))}
          </div>
        </div>

        {/* For clinicians */}
        <div>
          <h4 className="text-xs font-medium text-white uppercase tracking-widest mb-4">For clinicians</h4>
          <div className="flex flex-col gap-2">
            {["List your practice", "Pricing plans", "Verification process", "Clinician login"].map((l) => (
              <Link key={l} href="#" className="text-sm hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.6)" }}>{l}</Link>
            ))}
          </div>
        </div>

        {/* Company */}
        <div>
          <h4 className="text-xs font-medium text-white uppercase tracking-widest mb-4">Company</h4>
          <div className="flex flex-col gap-2">
            {["About us", "Our mission", "Blog", "Contact", "Press"].map((l) => (
              <Link key={l} href="#" className="text-sm hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.6)" }}>{l}</Link>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t px-6 py-5 max-w-screen-xl mx-auto flex justify-between items-center text-xs" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <span>© 2026 AsianTherapist.com · Built with care for the Asian community</span>
        <div className="flex gap-5">
          {["Privacy policy", "Terms of use", "Cookie settings"].map((l) => (
            <Link key={l} href="#" className="hover:text-white transition-colors no-underline" style={{ color: "rgba(255,255,255,0.45)" }}>{l}</Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
