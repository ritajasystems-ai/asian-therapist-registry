import Link from "next/link";

export default function PracticeRoomBanner() {
  return (
    <Link
      href="/practice-room"
      className="block rounded-xl border px-5 py-4 mb-8 no-underline transition-colors"
      style={{ borderColor: "var(--border)", background: "var(--teal-50)" }}
    >
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs font-medium tracking-wider uppercase" style={{ color: "var(--saffron)" }}>
          New
        </span>
        <span className="text-sm" style={{ color: "var(--text-primary)" }}>
          <strong>The Practice Room</strong> — a monthly mentorship session for early-career
          private practitioners. Learn how senior clinicians built their practice.
        </span>
        <span className="text-sm font-medium ml-auto" style={{ color: "var(--teal-700)" }}>
          Join free →
        </span>
      </div>
    </Link>
  );
}
