import type { ReactNode } from "react";
import {
  Checklist,
  FillBlock,
  GuidedQuestions,
  Intro,
  RatingTable,
  SectionTitle,
} from "@/lib/resources/worksheet-parts";

export function gapWorksheetBody(slug: string): ReactNode | undefined {
  switch (slug) {
    case "cognitive-distortions-worksheet":
      return (
        <>
          <Intro>Circle the distortion(s) in your hot thought, then write a more flexible line.</Intro>
          <Checklist
            items={[
              "All-or-nothing — “I always fail”",
              "Mind reading — “They think I’m weak”",
              "Catastrophizing — “This will ruin everything”",
              "Should statements — “I must not struggle”",
              "Labeling — “I’m a bad son/daughter”",
              "Discounting positives — “That doesn’t count”",
            ]}
          />
          <SectionTitle>Your turn</SectionTitle>
          <GuidedQuestions
            items={[
              { prompt: "Situation", lines: 1 },
              { prompt: "Hot thought", lines: 2 },
              { prompt: "Distortion(s) name", lines: 1 },
              { prompt: "Balanced reframe", lines: 2 },
            ]}
          />
        </>
      );
    case "coping-skills-depression":
      return (
        <>
          <Intro>Pick one skill per day — small counts.</Intro>
          <SectionTitle>Body & routine</SectionTitle>
          <Checklist items={["Daylight / short walk", "Shower / one meal", "Sleep window (same wake time)"]} />
          <SectionTitle>Connection</SectionTitle>
          <Checklist items={["One message to a safe person", "Sit near others without performing", "Ask for practical help once"]} />
          <SectionTitle>Thoughts</SectionTitle>
          <Checklist items={["Thought record one line", "Behavioral activation one step", "Limit rumination time box"]} />
          <SectionTitle>When to escalate</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "supporting-someone-with-depression":
      return (
        <>
          <Intro>You cannot cure depression — you can reduce isolation and shame.</Intro>
          <SectionTitle>Helpful</SectionTitle>
          <Checklist
            items={[
              "Listen without fixing every time",
              "Offer specific help (meal, appointment ride)",
              "Encourage professional care without force",
              "Notice improvement, not only symptoms",
            ]}
          />
          <SectionTitle>Avoid</SectionTitle>
          <Checklist
            items={[
              "“Just think positive” / comparison to others",
              "Threats or guilt about family reputation",
              "Sharing their story without permission",
            ]}
          />
          <SectionTitle>One sentence you could say</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "practicing-gratitude":
      return (
        <>
          <Intro>Gratitude is not denial of pain — noticing one true good thing when the mind narrows.</Intro>
          <GuidedQuestions
            items={[
              { prompt: "Today, one small thing that was not terrible", lines: 2 },
              { prompt: "Someone or something you rely on (even quietly)", lines: 2 },
              { prompt: "One strength you used this week", lines: 2 },
            ]}
          />
        </>
      );
    case "rain-mindfulness-worksheet":
      return (
        <>
          <Checklist
            items={[
              "Recognize — name the feeling",
              "Allow — let it be here without fixing yet",
              "Investigate — where in the body? what story?",
              "Nurture — what would kindness look like now?",
            ]}
          />
          <SectionTitle>Practice log</SectionTitle>
          <FillBlock lines={4} />
        </>
      );
    case "exposure-session-log":
      return (
        <>
          <Intro>One row per practice — in vivo or imaginal.</Intro>
          <RatingTable
            headers={["Date", "Exposure task", "Peak SUDS", "End SUDS", "Minutes", "What I learned"]}
            rows={6}
          />
        </>
      );
    case "mens-mental-health-conversation":
      return (
        <>
          <Intro>Strength can include naming struggle. Adapt to your culture and relationship.</Intro>
          <ul className="space-y-2 text-sm list-disc pl-5" style={{ color: "var(--text-secondary)" }}>
            <li>“I’ve been under a lot of pressure — I’m talking to someone professional.”</li>
            <li>“I’m not broken; I need tools like anyone with a health issue.”</li>
            <li>“I’d rather tell you myself than have you worry from rumors.”</li>
          </ul>
          <SectionTitle>Who could you tell first?</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "suicide-conversation-starters":
      return (
        <>
          <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>
            If someone is in immediate danger, contact local emergency services. This sheet supports caring questions,
            not assessment certification.
          </p>
          <Checklist
            items={[
              "“Sometimes when people feel trapped, they think about not being alive. Is that happening for you?”",
              "“I’m glad you told me. We can figure out next steps together.”",
              "“Who else safe should know so you’re not carrying this alone?”",
            ]}
          />
          <SectionTitle>Resources to write in plan</SectionTitle>
          <FillBlock lines={3} />
        </>
      );
    case "coping-grief-holidays":
      return (
        <>
          <GuidedQuestions
            items={[
              { prompt: "What makes this season hard (person, place, ritual)?", lines: 2 },
              { prompt: "What you might skip, shorten, or change this year", lines: 2 },
              { prompt: "One way to honor the person or loss", lines: 2 },
              { prompt: "One support person you can contact", lines: 1 },
            ]}
          />
        </>
      );
    case "guide-finding-a-therapist":
      return (
        <>
          <SectionTitle>1. Clarify what you need</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>2. Check credentials & fit</SectionTitle>
          <Checklist
            items={[
              "Licensed/registered in your country or region",
              "Language you think in for hard topics",
              "Experience with your concern (anxiety, trauma, couples, etc.)",
              "Cultural humility — not stereotypes",
            ]}
          />
          <SectionTitle>3. First session questions</SectionTitle>
          <FillBlock lines={3} />
        </>
      );
    case "social-anxiety-reputation-fears":
      return (
        <>
          <Intro>Fear of judgment often mixes social threat with family reputation — both can go on the exposure list.</Intro>
          <GuidedQuestions
            items={[
              { prompt: "Worst-case social story (“everyone will think…”)", lines: 2 },
              { prompt: "Smallest approach behavior you could try this week", lines: 2 },
              { prompt: "Balanced thought after approach", lines: 2 },
            ]}
          />
        </>
      );
    case "cbt-problem-solving-worksheet":
      return (
        <>
          <GuidedQuestions
            items={[
              { prompt: "1. Define the problem (specific, solvable slice)", lines: 2 },
              { prompt: "2. Brainstorm options (no judging yet)", lines: 4 },
              { prompt: "3. Pick one option — pros/cons", lines: 3 },
              { prompt: "4. Action step — when, where", lines: 2 },
              { prompt: "5. Review — what happened?", lines: 2 },
            ]}
          />
        </>
      );
    case "safety-crisis-plan":
      return (
        <>
          <SectionTitle>Warning signs (thoughts, body, behavior)</SectionTitle>
          <FillBlock lines={3} />
          <SectionTitle>Internal coping (skills that helped before)</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>People & places for distraction/support</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>Professional contacts & local crisis line / emergency</SectionTitle>
          <FillBlock lines={3} />
          <SectionTitle>Make environment safer (means restriction — with support)</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "sleep-hygiene-cbt":
      return (
        <>
          <Checklist
            items={[
              "Same wake time daily (±30 min)",
              "Bed for sleep & intimacy only — not worry scrolling",
              "Wind-down 30–60 min (dim light, no heated talks)",
              "Worry jot pad — park concerns until tomorrow",
              "Leave bed if awake ~20+ min; return when sleepy",
            ]}
          />
          <SectionTitle>Sleep log (optional week)</SectionTitle>
          <RatingTable headers={["Date", "Bedtime", "Wake", "Quality 0–10", "Notes"]} rows={5} />
        </>
      );
    case "dbt-dear-man":
      return (
        <>
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>
            <strong>D</strong>escribe · <strong>E</strong>xpress · <strong>A</strong>ssert · <strong>R</strong>einforce ·{" "}
            <strong>M</strong>indful · <strong>A</strong>ppear confident · <strong>N</strong>egotiate
          </p>
          <GuidedQuestions
            items={[
              { prompt: "Describe facts (no judgment)", lines: 2 },
              { prompt: "Express feelings & impact", lines: 2 },
              { prompt: "Assert what you need", lines: 2 },
              { prompt: "Reinforce why it helps both sides", lines: 2 },
            ]}
          />
        </>
      );
    case "anger-conflict-family":
      return (
        <>
          <GuidedQuestions
            items={[
              { prompt: "Trigger (words, tone, topic)", lines: 2 },
              { prompt: "Body signals (heat, tight jaw, urge to leave/attack)", lines: 2 },
              { prompt: "Pause plan (STOP, leave room, water, breath)", lines: 2 },
              { prompt: "Repair later — what you want them to understand", lines: 2 },
            ]}
          />
        </>
      );
    case "grief-loss-handout":
      return (
        <>
          <Checklist
            items={[
              "Grief waves — not linear",
              "Migration can complicate rituals and goodbyes",
              "Guilt and anger can coexist with love",
              "Seek help if you cannot function, use substances to cope, or feel unsafe",
            ]}
          />
          <SectionTitle>What would support look like this month?</SectionTitle>
          <FillBlock lines={3} />
        </>
      );
    case "trauma-window-of-tolerance":
      return (
        <>
          <Intro>Hyperarousal (fight/flight) vs hypoarousal (shutdown) — goal is return to window when possible.</Intro>
          <SectionTitle>My hyper signs</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>My shutdown signs</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>Skills that help (grounding, movement, safe person)</SectionTitle>
          <FillBlock lines={3} />
        </>
      );
    case "couples-communication-starter":
      return (
        <>
          <SectionTitle>Speaker — listener rules</SectionTitle>
          <Checklist
            items={[
              "One speaker, one listener — swap roles",
              "Listener repeats back gist before responding",
              "Time-out if flooding — return in 30+ minutes",
            ]}
          />
          <SectionTitle>Topic for this week (one issue only)</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "affirming-diaspora-care":
      return (
        <>
          <Checklist
            items={[
              "Ask language preference and code-switching comfort",
              "Explore family structure without assuming “traditional”",
              "Name immigration, racism, religion, LGBTQ+ stress if relevant",
              "Avoid “model minority” or “all Asian families are…”",
              "Document identity-affirming goals in client words",
            ]}
          />
        </>
      );
    case "parenting-anger-coping-kids":
      return (
        <>
          <Intro>For caregivers — model pause before correction.</Intro>
          <Checklist
            items={[
              "Name feeling: “You look furious”",
              "Safe outlet: stomp, squeeze pillow, draw anger",
              "Repair after calm — what happened, what next time",
            ]}
          />
          <FillBlock lines={2} />
        </>
      );
    case "gratitude-jar-family":
      return (
        <>
          <Intro>Each week, each person adds one note — read together on a chosen day.</Intro>
          <GuidedQuestions
            items={[
              { prompt: "Jar location & day to read", lines: 1 },
              { prompt: "First three note prompts for your family", lines: 3 },
            ]}
          />
        </>
      );
    case "parenting-guide-short":
      return (
        <>
          <SectionTitle>When to consider therapy for a child/teen</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>How to listen without interrogating</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>Care for yourself as a parent</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "clinician-burnout-checklist":
      return (
        <>
          <Checklist
            items={[
              "Caseload within agreed cap",
              "Supervision / peer consult this month",
              "At least one non-work block on calendar",
              "Sleep and health basics checked",
              "Compassion for self — same standards as clients?",
              "Consider reducing intake if cynicism or dread is high",
            ]}
          />
        </>
      );
    case "affirming-therapy-spaces-handout":
      return (
        <>
          <Checklist
            items={[
              "Intake asks pronouns, name, identity — optional depth",
              "Forms use inclusive language",
              "Telehealth privacy tips for unsafe homes",
              "Display or state stance on discrimination",
              "Plan for repair if you miss a cue",
            ]}
          />
        </>
      );
    case "profile-writing-toolkit":
      return (
        <>
          <Intro>Patients scan for safety, language, and “someone like me” — not only credentials.</Intro>
          <SectionTitle>Story arc (2–3 sentences each)</SectionTitle>
          <GuidedQuestions
            items={[
              { prompt: "Who you help best", lines: 2 },
              { prompt: "What first sessions feel like", lines: 2 },
              { prompt: "How culture shows up in your work (specific, not vague)", lines: 2 },
            ]}
          />
          <p className="text-xs mt-4" style={{ color: "var(--text-muted)" }}>
            Then complete the AsianTherapist profile worksheet for field-by-field draft.
          </p>
        </>
      );
    case "dbt-give-fast":
      return (
        <>
          <Intro>
            Use <strong>GIVE</strong> when the relationship matters as much as the outcome. Use <strong>FAST</strong> when
            self-respect must not be traded away — especially under family duty pressure.
          </Intro>
          <SectionTitle>GIVE — keep the relationship</SectionTitle>
          <Checklist
            items={[
              "G — Gentle (tone, no attacks or sarcasm)",
              "I — Interested (listen; don’t multitask shame-spirals)",
              "V — Validate (their feeling can make sense even if you disagree)",
              "E — Easy manner (soft face, humor if appropriate)",
            ]}
          />
          <SectionTitle>FAST — keep self-respect</SectionTitle>
          <Checklist
            items={[
              "F — Fair to self and other",
              "A — Apologies only when you mean it (not to buy peace)",
              "S — Stick to values (not reputation performance)",
              "T — Truthful — no exaggeration or hiding needs",
            ]}
          />
          <SectionTitle>Practice scenario (family / work)</SectionTitle>
          <GuidedQuestions
            items={[
              { prompt: "Situation — what you need to say or ask", lines: 2 },
              { prompt: "GIVE — how you will show you care while asking", lines: 2 },
              { prompt: "FAST — line you will not cross (values / limits)", lines: 2 },
            ]}
          />
        </>
      );
    case "cbt-core-beliefs-worksheet":
      return (
        <>
          <Intro>
            Hot thoughts sit on rules (“If I struggle, I’m failing my family”) and deeper beliefs (“I am not enough”).
            Naming the layer helps you choose the right intervention.
          </Intro>
          <SectionTitle>Layer map</SectionTitle>
          <GuidedQuestions
            items={[
              { prompt: "Situation / trigger", lines: 1 },
              { prompt: "Hot automatic thought", lines: 1 },
              { prompt: "Intermediate belief / rule (If… then…)", lines: 2 },
              { prompt: "Core belief theme (worth, safety, control, belonging)", lines: 1 },
            ]}
          />
          <SectionTitle>Evidence & alternative (same layers)</SectionTitle>
          <GuidedQuestions
            items={[
              { prompt: "Evidence for / against the core belief", lines: 3 },
              { prompt: "More flexible core belief (not cheerleading — fair)", lines: 2 },
              { prompt: "One small behavior that fits the new belief", lines: 1 },
            ]}
          />
          <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
            Example core themes in diaspora clients: duty vs self, reputation = love, rest = selfishness, anger = disloyalty.
          </p>
        </>
      );
    case "self-help-exercises-worksheet":
      return (
        <>
          <Intro>
            Choose skills that fit your culture and schedule — not every item every day. Circle 2–3 for this week and
            note what helped.
          </Intro>
          <SectionTitle>Body & routine</SectionTitle>
          <Checklist
            items={[
              "10–20 min walk or stretch (can be split)",
              "Regular meals — even when appetite is low",
              "Sleep/wake time within ~1 hour window",
              "Limit doom-scrolling before bed",
            ]}
          />
          <SectionTitle>Connection & meaning</SectionTitle>
          <Checklist
            items={[
              "One honest check-in (friend, family, peer — not only about problems)",
              "Small act of service or kindness",
              "Spiritual or cultural practice if that grounds you",
              "Say no to one obligation that drains you",
            ]}
          />
          <SectionTitle>Mind & mood</SectionTitle>
          <Checklist
            items={[
              "Write worries for 10 minutes, then close the notebook",
              "One behavioral activation task (small, specific)",
              "Grounding (5-4-3-2-1 or breath) twice daily",
              "Limit alcohol/substances when mood is low",
            ]}
          />
          <SectionTitle>This week I will try</SectionTitle>
          <FillBlock lines={3} />
          <SectionTitle>What got in the way (shame, duty, time, family expectations)?</SectionTitle>
          <FillBlock lines={2} />
        </>
      );
    case "substance-harm-reduction":
      return (
        <>
          <Intro>
            This sheet is psychoeducation, not permission to harm. Goal: reduce risk, build honesty with a clinician, and
            separate shame from help-seeking.
          </Intro>
          <Checklist
            items={[
              "Using to cope with grief, shame, or pain is common — change is still possible",
              "Mixing alcohol with meds or driving while impaired — highest risk to cut first",
              "Tell a clinician what you use; many cultures hide this — safety beats reputation here",
              "Withdrawal from alcohol or benzos can be medical — do not stop alone without advice",
            ]}
          />
          <SectionTitle>Safer-use ideas (pick what fits — not all apply)</SectionTitle>
          <Checklist
            items={[
              "Plan use limits before the first drink/dose",
              "Eat, hydrate, and avoid using alone when possible",
              "Naloxone / local crisis numbers if opioids are involved (region-specific)",
              "Replace one high-risk night with a check-in call or meeting",
            ]}
          />
          <SectionTitle>When to seek urgent help</SectionTitle>
          <FillBlock lines={2} />
          <SectionTitle>One person I could tell this week (name / role)</SectionTitle>
          <FillBlock lines={1} />
        </>
      );
    default:
      return undefined;
  }
}
