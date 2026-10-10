import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Practice Room — Monthly Mentorship for Early-Career Therapists | AsianTherapist",
  description:
    "A monthly live session for therapists in their first 1-3 years of private practice. A senior practitioner from a different country each month answers real questions on getting clients, pricing, and building a practice.",
};

const upcoming = {
  country: "Nepal",
  flag: "🇳🇵",
  month: "November 2026",
  speakerTbd: true,
};

const faqs = [
  {
    q: "Who is this for?",
    a: "Psychologists, psychiatrists, and counsellors in their first 1-3 years of private practice — especially if you're struggling to get your first clients, unsure how to price sessions, or feel isolated without a senior mentor nearby.",
  },
  {
    q: "What happens in a session?",
    a: "A senior practitioner from one country joins for 30-40 minutes. Before the session, attendees submit real questions — how to get your first 10 clients, how to price sessions, how to handle no-shows, licensing across borders. The speaker answers live. No slides, no pitch — just a working conversation.",
  },
  {
    q: "Is it free?",
    a: "Yes, always free. Recordings and write-ups are published afterward so anyone who couldn't attend live can still benefit.",
  },
  {
    q: "How often does it run?",
    a: "Monthly, alternating between Nepal and India for now. We'll add more countries as the program grows.",
  },
  {
    q: "I'm a senior practitioner — can I speak?",
    a: "Yes — if you've built a private practice and want to help the next generation, we'd love to have you. Reach out via the link below.",
  },
];

export default function PracticeRoomPage() {
  return (
    <main>
      {/* HERO */}
      <section style={{ background: "var(--teal-700)" }} className="py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto">
          <div
            className="inline-block text-xs font-medium tracking-widest uppercase px-3 py-1 rounded-full mb-6"
            style={{ background: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.9)" }}
          >
            For early-career private practitioners
          </div>
          <h1 className="font-serif text-5xl font-normal text-white mb-5 leading-tight">
            The Practice Room
          </h1>
          <p className="text-lg mb-10 leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
            A monthly conversation for therapists just starting out — one country, one senior
            practitioner at a time. Bring your real questions about building a private practice.
            No lectures, just honest answers from someone who&apos;s done it.
          </p>
          <div className="flex items-center justify-center gap-4">
            <a
              href="#next-session"
              className="px-8 py-3.5 rounded-lg text-white font-medium text-sm no-underline"
              style={{ background: "var(--saffron)" }}
            >
              See the next session →
            </a>
            <Link
              href="/for-clinicians"
              className="px-8 py-3.5 rounded-lg text-sm no-underline"
              style={{ background: "rgba(255,255,255,0.12)", color: "white" }}
            >
              List your practice free
            </Link>
          </div>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-screen-xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: "🌱",
              title: "First 1-3 years in practice",
              body: "You've got your license, maybe a few clients — but no steady pipeline, no mentor down the hall, and a lot of questions nobody around you can answer.",
            },
            {
              icon: "💬",
              title: "Real questions, real answers",
              body: "Submit what you're actually stuck on — pricing, marketing, licensing, no-shows, burnout — and a senior practitioner answers live, not in theory.",
            },
            {
              icon: "🌏",
              title: "A different country each month",
              body: "Private practice looks different in Kathmandu than in Bangalore. We rotate the spotlight so the advice stays specific to where you practice.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border p-6"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}
            >
              <div className="text-2xl mb-3">{f.icon}</div>
              <div className="font-medium mb-2 text-sm" style={{ color: "var(--text-primary)" }}>
                {f.title}
              </div>
              <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                {f.body}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEXT SESSION */}
      <section id="next-session" className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-2xl mx-auto text-center">
          <div
            className="text-xs font-medium tracking-wider uppercase mb-3"
            style={{ color: "var(--saffron)" }}
          >
            Next session
          </div>
          <h2
            className="font-serif text-2xl font-normal mb-4"
            style={{ color: "var(--text-primary)" }}
          >
            {upcoming.flag} {upcoming.country} — {upcoming.month}
          </h2>
          <p className="text-sm leading-relaxed mb-8" style={{ color: "var(--text-secondary)" }}>
            {upcoming.speakerTbd
              ? "Speaker and exact date to be announced soon. Join the waitlist below and we'll email you as soon as it's confirmed."
              : null}
          </p>
          <div
            className="rounded-2xl border p-6 text-left mx-auto max-w-md"
            style={{ borderColor: "var(--border)", background: "var(--ground)" }}
          >
            <div className="font-medium mb-2 text-sm" style={{ color: "var(--text-primary)" }}>
              Want to attend or submit a question?
            </div>
            <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
              Email us your question and we&apos;ll notify you with the date, time, and link.
            </p>
            <a
              href="mailto:hello@asiantherapist.app?subject=Practice%20Room%20-%20Join%20%26%20Submit%20a%20Question"
              className="block text-center py-2.5 rounded-lg text-sm font-medium no-underline"
              style={{ background: "var(--teal-700)", color: "white" }}
            >
              Email to join →
            </a>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 px-6" style={{ background: "var(--ground)" }}>
        <div className="max-w-screen-xl mx-auto">
          <h2
            className="font-serif text-2xl font-normal mb-2 text-center"
            style={{ color: "var(--text-primary)" }}
          >
            How it works
          </h2>
          <p className="text-sm text-center mb-12" style={{ color: "var(--text-muted)" }}>
            One session, one country, every month
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-8">
            {[
              { n: "1", title: "Submit your question", body: "Tell us what you're stuck on before the session — pricing, clients, licensing, anything." },
              { n: "2", title: "Join live", body: "30-40 minutes, one senior practitioner, real answers. Free, online, no slides." },
              { n: "3", title: "Watch it later", body: "Can't make it live? The recording and a write-up are published on our blog." },
              { n: "4", title: "Next month, new country", body: "We rotate between Nepal and India for now, adding more countries as the program grows." },
            ].map((s) => (
              <div key={s.n} className="text-center">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center font-serif text-xl text-white mx-auto mb-4"
                  style={{ background: "var(--teal-700)" }}
                >
                  {s.n}
                </div>
                <div className="font-medium mb-2" style={{ color: "var(--text-primary)" }}>
                  {s.title}
                </div>
                <div className="text-sm" style={{ color: "var(--text-muted)" }}>{s.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-6" style={{ background: "var(--surface)" }}>
        <div className="max-w-2xl mx-auto">
          <h2
            className="font-serif text-2xl font-normal mb-8 text-center"
            style={{ color: "var(--text-primary)" }}
          >
            Questions
          </h2>
          <div className="flex flex-col gap-6">
            {faqs.map((f) => (
              <div key={f.q}>
                <div className="font-medium mb-1 text-sm" style={{ color: "var(--text-primary)" }}>
                  {f.q}
                </div>
                <div className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {f.a}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 text-center" style={{ background: "var(--teal-700)" }}>
        <div className="max-w-xl mx-auto">
          <h2 className="font-serif text-2xl font-normal text-white mb-3">
            Starting out and stuck? You&apos;re not the only one.
          </h2>
          <p className="text-sm mb-8 leading-relaxed" style={{ color: "rgba(255,255,255,0.7)" }}>
            Join The Practice Room, and while you&apos;re here — list your practice free so
            patients and the senior practitioners in this series can find you too.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <a
              href="mailto:hello@asiantherapist.app?subject=Practice%20Room%20-%20Join%20%26%20Submit%20a%20Question"
              className="inline-block px-8 py-3.5 rounded-lg text-white font-medium text-sm no-underline"
              style={{ background: "var(--saffron)" }}
            >
              Join the next session →
            </a>
            <Link
              href="/for-clinicians"
              className="inline-block px-8 py-3.5 rounded-lg text-sm no-underline"
              style={{ background: "rgba(255,255,255,0.12)", color: "white" }}
            >
              List your practice free
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
