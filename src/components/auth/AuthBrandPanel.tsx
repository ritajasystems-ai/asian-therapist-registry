import Link from "next/link";

/**
 * Brand panel shared by the login pages (/login, /login/patient, /login/complete).
 * Phones get a slim logo bar above the form; from md up, the full left-hand panel.
 */
export default function AuthBrandPanel() {
  return (
    <>
    <div className="md:hidden px-6 py-4" style={{ background: "linear-gradient(160deg, var(--teal-700), var(--brand-deep))" }}>
      <Link href="/" className="flex items-center gap-2 no-underline">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-base" style={{ background: "var(--saffron)" }}>🌏</div>
        <span className="font-serif text-lg text-white">AsianTherapist</span>
      </Link>
    </div>
    <div className="hidden md:flex flex-col justify-center px-16 py-12" style={{ background: "linear-gradient(160deg, var(--teal-700), var(--brand-deep))" }}>
      <Link href="/" className="flex items-center gap-2 mb-12 no-underline">
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg" style={{ background: "var(--saffron)" }}>🌏</div>
        <span className="font-serif text-xl text-white">AsianTherapist</span>
      </Link>
      <h2 className="font-serif text-3xl font-normal text-white mb-4 leading-snug" style={{ textWrap: "balance" }}>
        Mental health care that understands your culture
      </h2>
      <p className="text-sm leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.7)" }}>
        Connect with verified Asian psychologists and psychiatrists who speak your language — literally and culturally.
      </p>
      <div className="flex flex-col gap-3">
        {["Culturally informed care in 32+ languages", "Verified credentials, genuine patient reviews", "Online and in-person across 49 countries", "AI-discoverable — find us via ChatGPT, Gemini & Perplexity"].map((item) => (
          <div key={item} className="flex items-center gap-3 text-sm" style={{ color: "rgba(255,255,255,0.85)" }}>
            <div className="w-2 h-2 rounded-full shrink-0" style={{ background: "var(--saffron)" }} />
            {item}
          </div>
        ))}
      </div>
    </div>
    </>
  );
}
