import type { ReactNode } from "react";
import {
  Checklist,
  FillBlock,
  GuidedQuestions,
  Intro,
  RatingTable,
  SectionTitle,
} from "@/lib/resources/worksheet-parts";

/** Additional CBT / DBT / OCD / phobia worksheet bodies. */
export function expandedClinicalBody(slug: string): ReactNode | undefined {
  switch (slug) {
    case "challenging-negative-thoughts":
      return (
        <>
          <Intro>
            Treat the hot thought like a claim in court: what facts support it, what facts contradict it, and what is
            a more accurate summary?
          </Intro>
          <GuidedQuestions
            items={[
              { prompt: "Situation", lines: 1 },
              { prompt: "Hot thought (exact words)", lines: 2 },
              { prompt: "Mood (0–10)", lines: 1 },
              { prompt: "Evidence this thought is 100% true", lines: 3 },
              { prompt: "Evidence this thought is not fully true", lines: 3 },
              { prompt: "Alternative balanced thought", lines: 2 },
              { prompt: "Mood now (0–10)", lines: 1 },
            ]}
          />
        </>
      );
    case "decatastrophizing-worksheet":
      return (
        <>
          <Intro>
            Write the catastrophe story your mind tells. Then shrink it to what is realistic and what you would do if
            part of it happened.
          </Intro>
          <GuidedQuestions
            items={[
              { prompt: "What are you afraid will happen?", lines: 2 },
              { prompt: "If that happened, what would be the next worst part?", lines: 2 },
              { prompt: "Most likely outcome (not best, not worst)", lines: 2 },
              { prompt: "How would you cope or who would help?", lines: 3 },
              { prompt: "Worry strength before / after (0–10)", lines: 1 },
            ]}
          />
        </>
      );
    case "anxiety-coping-skills":
      return (
        <>
          <Intro>Circle skills you will practice this week. Use in order: body first, then thoughts, then action.</Intro>
          <SectionTitle>Body</SectionTitle>
          <Checklist
            items={[
              "Paced breathing (4-2-6)",
              "5-4-3-2-1 grounding",
              "Cold water on face / hold ice (brief)",
              "Walk 10 minutes",
            ]}
          />
          <SectionTitle>Thoughts (CBT)</SectionTitle>
          <Checklist
            items={[
              "Worry exploration worksheet",
              "Thought record",
              "Decatastrophizing",
              "Scheduled worry time (15 min/day)",
            ]}
          />
          <SectionTitle>Action</SectionTitle>
          <Checklist
            items={[
              "One approach behavior (exposure step)",
              "Call safe support person",
              "Problem-solve one concrete step",
            ]}
          />
          <SectionTitle>My plan this week</SectionTitle>
          <FillBlock lines={3} />
        </>
      );
    case "panic-body-sensations-log":
      return (
        <>
          <Intro>
            Log panic or high anxiety episodes. Goal: notice patterns without fighting sensations — foundation for
            interoceptive exposure with your therapist.
          </Intro>
          <RatingTable
            headers={["Date", "Trigger", "Body sensations", "Feared outcome", "Peak anxiety 0–10", "What helped"]}
            rows={5}
          />
        </>
      );
    case "exposure-hierarchy":
      return (
        <>
          <Intro>
            List situations you avoid. Rate Subjective Units of Distress (SUDS) 0–100. Start with items rated 30–45.
          </Intro>
          <RatingTable headers={["Situation", "SUDS (0–100)", "Planned step / date", "Peak SUDS during practice", "Notes"]} rows={8} />
        </>
      );
    case "activity-mood-log":
      return (
        <>
          <Intro>Record activities and mood before/after. Look for small lifts, not perfect days.</Intro>
          <RatingTable headers={["Time", "Activity", "Mood before 0–10", "Mood after 0–10", "Notes"]} rows={10} />
        </>
      );
    case "depression-psychoeducation":
      return (
        <>
          <Intro>
            Depression is a common health condition — not laziness or weak character. Culture and family pressure can
            make it harder to name.
          </Intro>
          <SectionTitle>Common experiences</SectionTitle>
          <Checklist
            items={[
              "Low mood, emptiness, or irritability most days",
              "Loss of interest in things you used to enjoy",
              "Sleep or appetite changes; fatigue",
              "Hard to concentrate; guilt or worthlessness",
              "Thoughts that life is not worth living — tell a professional immediately",
            ]}
          />
          <SectionTitle>What helps (with a clinician)</SectionTitle>
          <Checklist
            items={[
              "Behavioral activation — small steps back into life",
              "CBT for thought patterns and avoidance",
              "Medication when indicated (psychiatrist)",
              "Support that respects culture and family context",
            ]}
          />
        </>
      );
    case "ocd-intrusive-thoughts-psychoeducation":
      return (
        <>
          <Intro>
            Intrusive thoughts are unwanted mental events — not wishes. In OCD, rituals temporarily reduce anxiety but
            strengthen the loop.
          </Intro>
          <SectionTitle>Obsession → compulsion loop</SectionTitle>
          <GuidedQuestions
            items={[
              { prompt: "My intrusive thought or image (write without detail if triggering)", lines: 2 },
              { prompt: "What I do to feel better (ritual / avoidance / reassurance)", lines: 2 },
              { prompt: "Short-term relief (0–10)", lines: 1 },
              { prompt: "Long-term cost to my life", lines: 2 },
            ]}
          />
          <p className="text-xs mt-4" style={{ color: "var(--text-muted)" }}>
            ERP with a trained clinician is the gold-standard treatment for OCD — not thought suppression alone.
          </p>
        </>
      );
    case "erp-exposure-response-log":
      return (
        <>
          <Intro>Log each ERP practice: trigger, obsession, urge to ritual, and what you did instead.</Intro>
          <RatingTable
            headers={[
              "Date",
              "Trigger / situation",
              "Obsession (brief)",
              "Ritual urge 0–10",
              "Exposure task",
              "Peak anxiety",
              "Response prevention",
            ]}
            rows={6}
          />
        </>
      );
    case "compulsion-delay-plan":
      return (
        <>
          <Intro>Gradually delay the ritual. Pair with an alternative response you script in advance.</Intro>
          <GuidedQuestions
            items={[
              { prompt: "Target compulsion", lines: 1 },
              { prompt: "Current delay (seconds/minutes)", lines: 1 },
              { prompt: "New delay goal this week", lines: 1 },
              { prompt: "Scripted alternative (e.g. ‘Maybe, maybe not’ + breathe)", lines: 2 },
              { prompt: "Support person / check-in plan", lines: 2 },
            ]}
          />
        </>
      );
    case "phobia-fear-ladder":
      return (
        <>
          <Intro>Build a ladder from easiest to hardest contact with the feared object or situation. Stay until SUDS drops ~50%.</Intro>
          <RatingTable headers={["Step", "Situation", "SUDS 0–100", "Date attempted", "Outcome"]} rows={8} />
        </>
      );
    case "safety-behaviors-phobia":
      return (
        <>
          <Intro>Safety behaviors feel helpful but block learning that you can cope. List yours before exposure.</Intro>
          <GuidedQuestions
            items={[
              { prompt: "Phobia / feared situation", lines: 1 },
              { prompt: "Safety behaviors (escape, distraction, alcohol, reassurance, etc.)", lines: 3 },
              { prompt: "What fear predicts if I drop this safety behavior?", lines: 2 },
              { prompt: "Experiment: drop one behavior on next exposure", lines: 2 },
            ]}
          />
        </>
      );
    case "dbt-distress-tolerance-tipp":
      return (
        <>
          <Intro>Use TIPP when emotion mind is high and problem-solving can wait. Not for daily stress — crisis survival.</Intro>
          <SectionTitle>T — Temperature</SectionTitle>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Cold water on face or hold ice pack (safe duration). Activates dive reflex to slow heart rate.
          </p>
          <SectionTitle>I — Intense exercise</SectionTitle>
          <FillBlock lines={1} />
          <SectionTitle>P — Paced breathing</SectionTitle>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Exhale longer than inhale (e.g. 4 in, 6 out) for 2–3 minutes.</p>
          <SectionTitle>P — Progressive relaxation</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "dbt-stop-skill":
      return (
        <>
          <Checklist
            items={[
              "Stop — freeze; do not react",
              "Take a step back — breathe; unglue from the situation",
              "Observe — body, thoughts, urges without acting",
              "Proceed mindfully — choose effective action aligned with values",
            ]}
          />
          <SectionTitle>Practice log</SectionTitle>
          <RatingTable headers={["Situation", "Urge", "STOP used?", "What I did instead", "Outcome"]} rows={4} />
        </>
      );
    case "dbt-diary-card":
      return (
        <>
          <Intro>Track target behaviors, urges, and skills used — one row per day or per session.</Intro>
          <RatingTable
            headers={["Day", "Target behaviors / urges", "Skills used (TIPP, STOP, etc.)", "Mood 0–10", "Notes"]}
            rows={7}
          />
        </>
      );
    case "dbt-wise-mind":
      return (
        <>
          <Intro>Wise mind integrates emotion mind and reasonable mind — not suppressing feelings or ignoring facts.</Intro>
          <GuidedQuestions
            items={[
              { prompt: "Decision or dilemma", lines: 2 },
              { prompt: "Emotion mind says…", lines: 2 },
              { prompt: "Reasonable mind says…", lines: 2 },
              { prompt: "Wise mind / values-aligned choice", lines: 3 },
            ]}
          />
        </>
      );
    case "dbt-emotion-identification":
      return (
        <>
          <Intro>Pause and name the emotion before fixing or avoiding it.</Intro>
          <GuidedQuestions
            items={[
              { prompt: "What happened?", lines: 2 },
              { prompt: "Body sensations", lines: 2 },
              { prompt: "Emotion word(s)", lines: 1 },
              { prompt: "Urge (attack, avoid, fix, numb…)", lines: 1 },
              { prompt: "Effective action (if any) aligned with values", lines: 2 },
            ]}
          />
        </>
      );
    default:
      return undefined;
  }
}
