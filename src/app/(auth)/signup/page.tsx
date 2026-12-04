import Link from "next/link";

export default function SignupChooserPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ background: "var(--ground)" }}>
      <Link href="/" className="flex items-center gap-2 mb-8 no-underline">
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-base" style={{ background: "var(--saffron)" }}>🌏</div>
        <span className="font-serif text-lg" style={{ color: "var(--text-primary)" }}>AsianTherapist</span>
      </Link>

      <div className="w-full max-w-2xl">
        <h1 className="font-serif text-2xl font-normal text-center mb-2" style={{ color: "var(--text-primary)" }}>
          Which best describes you?
        </h1>
        <p className="text-sm text-center mb-8" style={{ color: "var(--text-muted)" }}>
          Both accounts are free. Choose the one that matches you.
        </p>

        <div className="grid gap-5 md:grid-cols-2">
          <Link
            href="/signup/patient"
            className="no-underline rounded-2xl border p-7 flex flex-col"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="text-3xl mb-3">🧑‍💼</div>
            <div className="font-serif text-lg mb-2" style={{ color: "var(--text-primary)" }}>I&apos;m looking for a therapist</div>
            <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>
              Search verified Asian therapists and psychiatrists, save profiles and send enquiries.
            </p>
            <span className="mt-auto text-sm font-semibold" style={{ color: "var(--link)" }}>Create a patient account →</span>
          </Link>

          <Link
            href="/signup/clinician"
            className="no-underline rounded-2xl border p-7 flex flex-col"
            style={{ background: "var(--surface)", borderColor: "#E8A04A" }}
          >
            <div className="text-3xl mb-3">🩺</div>
            <div className="font-serif text-lg mb-2" style={{ color: "var(--text-primary)" }}>I&apos;m a therapist or psychiatrist</div>
            <p className="text-sm mb-5" style={{ color: "var(--text-muted)" }}>
              List your practice on the directory. We verify your credentials by hand before your profile goes live.
            </p>
            <span className="mt-auto text-sm font-semibold" style={{ color: "#E8A04A" }}>Register my practice →</span>
          </Link>
        </div>

        <p className="text-center text-xs mt-8" style={{ color: "var(--text-muted)" }}>
          Already have an account?{" "}
          <Link href="/login" className="no-underline font-medium" style={{ color: "var(--teal-500)" }}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
