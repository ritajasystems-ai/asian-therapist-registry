import { Fragment, type ReactNode } from "react";
import { expandedClinicalBody } from "@/lib/resources/content-clinical-expanded";
import { gapWorksheetBody } from "@/lib/resources/content-gap-worksheets";
import { FillBlock, SectionTitle } from "@/lib/resources/worksheet-parts";

/** Printable worksheet body per slug — expand over time; PDF/DOCX files optional in manifest. */
export function ResourceBody({ slug }: { slug: string }): ReactNode {
  const gap = gapWorksheetBody(slug);
  if (gap) return gap;
  const expanded = expandedClinicalBody(slug);
  if (expanded) return expanded;

  switch (slug) {
    case "automatic-thought-record":
      return (
        <>
          <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
            Write what happened in plain language. Automatic thoughts are often harsh, absolute, or shame-based
            (&quot;I failed everyone&quot;). A balanced thought is fair, flexible, and actionable — it does not have to
            sound cheerful.
          </p>
          <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
            Common triggers in our community: disappointing parents, comparison with cousins, visa or career
            uncertainty, caregiving overload, marriage pressure, or hiding struggle to protect family reputation.
          </p>
          <table className="w-full text-sm border-collapse mb-4" style={{ borderColor: "var(--border)" }}>
            <thead>
              <tr style={{ background: "var(--teal-50)" }}>
                <th className="border p-2 text-left w-[22%]">Situation / trigger</th>
                <th className="border p-2 text-left w-[28%]">Automatic thought</th>
                <th className="border p-2 text-left w-[10%]">Feeling 0–10</th>
                <th className="border p-2 text-left w-[22%]">Evidence for / against</th>
                <th className="border p-2 text-left w-[18%]">Balanced thought</th>
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5].map((n) => (
                <tr key={n}>
                  <td className="border p-2 h-20 align-top" />
                  <td className="border p-2 h-20 align-top" />
                  <td className="border p-2 h-20 align-top" />
                  <td className="border p-2 h-20 align-top" />
                  <td className="border p-2 h-20 align-top" />
                </tr>
              ))}
            </tbody>
          </table>
          <SectionTitle>Worked example (you may delete before printing for a client)</SectionTitle>
          <table className="w-full text-xs border-collapse mb-4 italic" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
            <tbody>
              <tr>
                <td className="border p-2 align-top w-[22%]">Aunt asked why I&apos;m not married yet at a family dinner.</td>
                <td className="border p-2 align-top w-[28%]">&quot;Everyone thinks I&apos;m a failure. I&apos;m letting my parents down.&quot;</td>
                <td className="border p-2 align-top w-[10%]">8 — shame, heat in face</td>
                <td className="border p-2 align-top w-[22%]">For: I felt judged. Against: One comment ≠ whole family; I am employed and caring for my parent.</td>
                <td className="border p-2 align-top w-[18%]">&quot;This hurt. I can set a boundary and still respect my family.&quot;</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Re-rate feeling (0–10) after the balanced thought: ______
          </p>
        </>
      );
    case "worry-exploration":
      return (
        <>
          <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
            Worries often mix <strong>what could happen</strong> with <strong>what is likely</strong>. Answer in writing;
            pause between questions. If the worry is about someone else&apos;s opinion, note whose voice it sounds like.
          </p>
          <div className="space-y-5 text-sm" style={{ color: "var(--text-secondary)" }}>
            <div>
              <p className="font-medium" style={{ color: "var(--text-primary)" }}>1. What are you worried about? (Be specific.)</p>
              <FillBlock lines={2} />
            </div>
            <div>
              <p className="font-medium" style={{ color: "var(--text-primary)" }}>2. Worst realistic outcome vs most likely outcome</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Worst (still possible, not movie-version):</p>
              <FillBlock lines={2} />
              <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>Most likely:</p>
              <FillBlock lines={2} />
            </div>
            <div>
              <p className="font-medium" style={{ color: "var(--text-primary)" }}>3. What evidence suggests the worry may not come true?</p>
              <FillBlock lines={3} />
            </div>
            <div>
              <p className="font-medium" style={{ color: "var(--text-primary)" }}>4. If the worst happened, what could you do? Who could support you?</p>
              <FillBlock lines={3} />
            </div>
            <div>
              <p className="font-medium" style={{ color: "var(--text-primary)" }}>5. Worry intensity now (0–10)</p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Before: ______ → After: ______</p>
            </div>
          </div>
        </>
      );
    case "behavioral-activation-planner":
      return (
        <>
          <p className="text-sm leading-relaxed mb-3" style={{ color: "var(--text-secondary)" }}>
            Plan <strong>small</strong> activities that match your values — not only chores. Include rest, connection,
            movement, and one thing that used to bring ease. Rate mood before and after (0–10) if helpful.
          </p>
          <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
            Examples: 10-minute walk, call one safe friend, cook one simple meal, prayer/meditation, help without
            over-functioning, say no to one extra obligation.
          </p>
          <div className="grid grid-cols-8 gap-1 text-xs mb-2">
            <div />
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d} className="font-medium text-center py-1" style={{ color: "var(--link)" }}>
                {d}
              </div>
            ))}
            {["Connection", "Body / movement", "Rest or joy", "Values / duty (small step)"].map((row) => (
              <Fragment key={row}>
                <div className="font-medium pr-1 py-2 leading-tight" style={{ color: "var(--text-primary)" }}>
                  {row}
                </div>
                {Array.from({ length: 7 }).map((_, i) => (
                  <div
                    key={i}
                    className="border rounded min-h-[72px] p-1"
                    style={{ borderColor: "var(--border)" }}
                  />
                ))}
              </Fragment>
            ))}
          </div>
          <SectionTitle>End of week reflection</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "grounding-54321":
      return (
        <>
          <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
            Use when your body feels ahead of your mind — racing heart, numbness, panic, or &quot;not here.&quot; Go slowly;
            it is fine to repeat a sense if you run out of items.
          </p>
          <SectionTitle>5-4-3-2-1 senses scan</SectionTitle>
          <ul className="space-y-3 text-sm leading-relaxed mb-6" style={{ color: "var(--text-secondary)" }}>
            {[
              ["5", "things you can see (name them aloud or in your head)"],
              ["4", "things you can touch (texture, temperature)"],
              ["3", "things you can hear"],
              ["2", "things you can smell (or two scents you like)"],
              ["1", "thing you can taste (or sip water mindfully)"],
            ].map(([n, label]) => (
              <li key={n}>
                <strong>{n}</strong> {label}
                <FillBlock lines={1} className="max-w-md" />
              </li>
            ))}
          </ul>
          <SectionTitle>Paced breathing (about 1 minute)</SectionTitle>
          <p className="text-sm mb-2" style={{ color: "var(--text-secondary)" }}>
            Breathe in 4 counts → hold 2 → out 6 counts. Repeat 4–6 times. Shoulders drop on the exhale.
          </p>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            If you feel unsafe, cannot breathe normally, or have thoughts of harming yourself, contact local emergency
            services or a crisis line — grounding supports regulation, not crisis treatment alone.
          </p>
        </>
      );
    case "talking-to-family-about-therapy":
      return (
        <>
          <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
            Seeking therapy is not a rejection of your family. In many Asian households, privacy around emotional
            struggle is protective — and it can also delay help. You choose how much to share.
          </p>
          <SectionTitle>What therapy is (and is not)</SectionTitle>
          <ul className="list-disc pl-5 space-y-1 text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
            <li>Confidential professional support for stress, mood, relationships, trauma, and life transitions.</li>
            <li>Not proof that you are &quot;crazy,&quot; weak, or disloyal.</li>
            <li>Not automatically shared with family unless you ask (check local laws for minors and safety exceptions).</li>
          </ul>
          <SectionTitle>Short scripts you can adapt</SectionTitle>
          <ul className="space-y-3 text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
            <li>
              <strong>To parents:</strong> &quot;I&apos;m seeing someone professional so I can cope better with work and
              still show up for the family. I&apos;d rather tell you myself than have you worry.&quot;
            </li>
            <li>
              <strong>If they worry about reputation:</strong> &quot;This stays private. It&apos;s like seeing a doctor — I&apos;m
              taking care of myself so things don&apos;t get worse.&quot;
            </li>
            <li>
              <strong>To a partner:</strong> &quot;I need a confidential space to sort my stress. It&apos;s about us doing
              better long-term, not blaming you.&quot;
            </li>
            <li>
              <strong>If you are not ready to tell everyone:</strong> &quot;I&apos;m working on some personal health things.
              I&apos;ll share more when I&apos;m ready.&quot;
            </li>
          </ul>
          <SectionTitle>When shame is high</SectionTitle>
          <ul className="list-disc pl-5 space-y-2 text-sm" style={{ color: "var(--text-secondary)" }}>
            <li>Start with one trusted ally (sibling, cousin, friend) before a group setting.</li>
            <li>Ask your therapist to role-play a conversation in your language or cultural tone.</li>
            <li>It is OK to attend therapy without disclosing — your care still counts.</li>
          </ul>
        </>
      );
    case "directory-profile-worksheet":
      return (
        <div className="space-y-5 text-sm" style={{ color: "var(--text-secondary)" }}>
          {[
            {
              title: "Full name & credentials (exactly as verified)",
              hint: "Example: Dr. Priya Sharma, PhD (Clinical Psychology), RP (Ontario)",
            },
            {
              title: "Languages you offer therapy in",
              hint: "List spoken language and whether sessions are fully in that language or bilingual.",
            },
            {
              title: "Countries / cities you serve (in-person vs online)",
              hint: "Example: Toronto in-person; online for Ontario and British Columbia only.",
            },
            {
              title: "Specialties (3–5)",
              hint: "Anxiety, trauma, couples, perinatal, diaspora identity, grief — avoid a long diagnosis laundry list.",
            },
            {
              title: "Cultural communities you know from lived or professional experience",
              hint: "Be specific and honest: e.g. South Asian diaspora, East Asian international students, multiracial families.",
            },
            {
              title: "Who you work best with",
              hint: "Age range, presentation, situational focus — not every diagnosis you ever treated.",
            },
            {
              title: "Your approach in plain language (2–3 sentences)",
              hint: "What happens in the first few sessions; how you integrate culture without stereotyping.",
            },
            {
              title: "Fees & session length (optional but builds trust)",
              hint: "50 min / $___ ; sliding scale yes/no; insurance receipts if applicable.",
            },
          ].map(({ title, hint }) => (
            <div key={title} className="border-b pb-4" style={{ borderColor: "var(--border)" }}>
              <div className="font-medium mb-1" style={{ color: "var(--text-primary)" }}>{title}</div>
              <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>{hint}</p>
              <FillBlock lines={2} />
            </div>
          ))}
        </div>
      );
    case "solo-practice-intake-template":
      return (
        <div className="space-y-5 text-sm" style={{ color: "var(--text-secondary)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Client name: _________________ Date: _________ Clinician: _________________
          </p>
          {[
            {
              title: "Presenting concerns",
              prompts: "What brings you in now? When did it start? What have you tried?",
            },
            {
              title: "Relevant history",
              prompts: "Prior therapy or psychiatric care; medical conditions; current medications and supplements.",
            },
            {
              title: "Family & cultural context",
              prompts: "Household structure, immigration/migration, religion/spirituality, family expectations, language preferences.",
            },
            {
              title: "Current stressors",
              prompts: "Work/school, finances, caregiving, relationship conflict, discrimination, visa/legal stress.",
            },
            {
              title: "Goals for therapy",
              prompts: "What would be different in 3 months? How will we know therapy is helping?",
            },
            {
              title: "Risk & safety (use your protocol)",
              prompts: "Self-harm, suicide, harm to others, substance use, domestic safety — document your screening.",
            },
            {
              title: "Emergency contact",
              prompts: "Name, relationship, phone — and whether contact is OK if you miss a session.",
            },
            {
              title: "Administrative acknowledgments",
              prompts: "Fees, cancellation, telehealth limits, record-keeping, consent to treatment — signed where required.",
            },
          ].map(({ title, prompts }) => (
            <div key={title}>
              <div className="font-medium mb-1" style={{ color: "var(--text-primary)" }}>{title}</div>
              <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>{prompts}</p>
              <FillBlock lines={3} />
            </div>
          ))}
        </div>
      );
    case "fees-cancellation-telehealth-policy":
      return (
        <div className="text-sm leading-relaxed space-y-4" style={{ color: "var(--text-secondary)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Replace bracketed items with your details. Review with local regulations and your professional body.
          </p>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Session fees</p>
            <p>
              Individual sessions are [length] minutes at [currency amount] per session. Payment is due [before session /
              within 24 hours] via [method]. Receipts for insurance/reimbursement are provided [if applicable].
            </p>
          </div>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Cancellation & no-shows</p>
            <p>
              Please cancel or reschedule at least [24/48] hours before your appointment. Late cancellations or missed
              appointments may be charged [full / partial fee] except in emergencies or serious illness. Repeated no-shows
              may lead to discharge from the practice.
            </p>
          </div>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Telehealth</p>
            <p>
              Online sessions use [platform]. You agree to join from a private location in [jurisdiction where you are
              licensed to practice]. Audio/video quality and privacy on your device are your responsibility; I will use
              a HIPAA-/PIPEDA-/GDPR-appropriate setup as required in my region. Telehealth is not for crisis care — know
              your local emergency number.
            </p>
          </div>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>Records & communication</p>
            <p>
              Clinical notes are stored [secure EHR / encrypted storage]. Non-urgent messages are answered within
              [business days]. Email/SMS may not be fully confidential — prefer the client portal where available.
            </p>
          </div>
          <p className="text-xs border-t pt-3" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
            This template is not legal advice. Customize for your country, insurer, and ethics code.
          </p>
        </div>
      );
    case "first-90-days-checklist":
      return (
        <>
          <SectionTitle>Weeks 1–4 — Foundation</SectionTitle>
          <ul className="space-y-2 text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
            {[
              "License/register verified for every jurisdiction you advertise",
              "Professional indemnity and mandatory local requirements checked",
              "Banking, invoicing, and tax basics in place (local accountant if needed)",
              "AsianTherapist profile draft → submitted for verification",
              "Fee structure and written policies (fees, cancel, telehealth)",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span className="shrink-0">☐</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <SectionTitle>Weeks 5–8 — Clinical operations</SectionTitle>
          <ul className="space-y-2 text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
            {[
              "Intake, consent, and release forms ready in your language(s)",
              "Supervision or peer consultation scheduled (frequency: ______)",
              "Note template and secure storage chosen",
              "Referral pathways documented (psychiatry, crisis, couples, etc.)",
              "Sustainable weekly caseload cap defined: ______ clients",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span className="shrink-0">☐</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <SectionTitle>Weeks 9–12 — Sustainability</SectionTitle>
          <ul className="space-y-2 text-sm" style={{ color: "var(--text-secondary)" }}>
            {[
              "Profile live with photo and credentials updated",
              "One channel for professional visibility (directory, website, community talk)",
              "Monthly burnout check-in on calendar",
              "Review what to stop doing — not only what to add",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <span className="shrink-0">☐</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </>
      );
    case "session-note-skeleton":
      return (
        <div className="text-sm space-y-4" style={{ color: "var(--text-secondary)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Client: _________ Date: _________ Session #: _________ Modality: in-person / telehealth
          </p>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>SOAP — Subjective</p>
            <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Client report; mood; sleep; stressors since last session.</p>
            <FillBlock lines={3} />
          </div>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>SOAP — Objective</p>
            <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Observed affect, engagement, relevant behavior (no speculation).</p>
            <FillBlock lines={2} />
          </div>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>SOAP — Assessment</p>
            <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Clinical impression; progress toward goals; risk update if applicable.</p>
            <FillBlock lines={2} />
          </div>
          <div>
            <p className="font-semibold mb-1" style={{ color: "var(--text-primary)" }}>SOAP — Plan</p>
            <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>Interventions used; homework; next appointment; referrals.</p>
            <FillBlock lines={2} />
          </div>
          <p className="text-xs pt-2 border-t" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
            <strong>DAP variant:</strong> combine Subjective + Objective into <strong>Data</strong>; keep Assessment and Plan as above.
          </p>
        </div>
      );
    default:
      return null;
  }
}
