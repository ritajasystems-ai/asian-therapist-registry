/** Short guidance shown on resource detail pages (print-friendly intro). */
export const RESOURCE_USAGE: Record<
  string,
  { whenToUse: string; clinicianTip?: string }
> = {
  "automatic-thought-record": {
    whenToUse:
      "After a distressing interaction, rumination spike, or shame-heavy moment — in session or as between-session homework.",
    clinicianTip:
      "Normalize family-duty and reputation themes; avoid framing balanced thoughts as ‘choosing self over family.’",
  },
  "challenging-negative-thoughts": {
    whenToUse: "When self-criticism or hopelessness dominates mood — depression or anxiety maintenance.",
    clinicianTip: "Use evidence columns; avoid debating ‘positivity.’",
  },
  "decatastrophizing-worksheet": {
    whenToUse: "Catastrophic ‘what if’ chains — exams, health anxiety, family disaster fears.",
  },
  "worry-exploration": {
    whenToUse:
      "When worry is vague, repetitive, or catastrophizing — especially about exams, migration, finances, or family expectations.",
    clinicianTip:
      "If probability stays high, pivot to problem-solving or exposure rather than reassurance loops.",
  },
  "anxiety-coping-skills": {
    whenToUse: "Psychoeducation + homework menu at start of CBT for anxiety.",
  },
  "panic-body-sensations-log": {
    whenToUse: "Panic disorder or high interoceptive sensitivity — before graded exposure.",
  },
  "exposure-hierarchy": {
    whenToUse: "Planning CBT exposure for anxiety, OCD, or phobia — one hierarchy per target fear.",
  },
  "behavioral-activation-planner": {
    whenToUse:
      "When mood is low, withdrawal is high, or the client says they ‘should’ do more but cannot start.",
    clinicianTip: "Include rest and connection, not only productivity; small steps count.",
  },
  "activity-mood-log": {
    whenToUse: "First 2–3 weeks of depression-focused CBT to find mood–activity links.",
  },
  "depression-psychoeducation": {
    whenToUse: "Early sessions or when stigma blocks engagement with depression care.",
  },
  "ocd-intrusive-thoughts-psychoeducation": {
    whenToUse: "Before ERP — especially when client confuses thoughts with intent or morality.",
    clinicianTip: "Do not provide reassurance about feared content.",
  },
  "erp-exposure-response-log": {
    whenToUse: "Between-session ERP homework for OCD.",
  },
  "compulsion-delay-plan": {
    whenToUse: "Step-down from full rituals toward response prevention.",
  },
  "phobia-fear-ladder": {
    whenToUse: "Specific phobia when single-target exposure is clearer than broad anxiety.",
  },
  "safety-behaviors-phobia": {
    whenToUse: "Before exposure — identify behaviors that block fear habituation.",
  },
  "dbt-distress-tolerance-tipp": {
    whenToUse: "Acute dysregulation when emotion mind blocks skillful action.",
    clinicianTip: "Screen physical contraindications for intense exercise / cold.",
  },
  "dbt-stop-skill": {
    whenToUse: "Impulsive replies, conflict with family, or urge to self-harm behavior (with safety plan).",
  },
  "dbt-diary-card": {
    whenToUse: "DBT-informed or skills-coaching cases — weekly review in session.",
  },
  "dbt-wise-mind": {
    whenToUse: "Values conflicts — duty to family vs self-care, career vs relationship.",
  },
  "dbt-emotion-identification": {
    whenToUse: "Alexithymia, anger–shame blends, or skipping straight to fixing.",
  },
  "grounding-54321": {
    whenToUse:
      "Acute stress, panic symptoms, dissociation ‘floaty’ feeling, or before a hard conversation.",
    clinicianTip: "Not a substitute for crisis care; pair with safety planning when risk is present.",
  },
  "talking-to-family-about-therapy": {
    whenToUse:
      "Psychoeducation when stigma, secrecy, or fear of ‘disloyalty’ blocks starting or continuing care.",
  },
  "directory-profile-worksheet": {
    whenToUse: "Before publishing or refreshing your AsianTherapist listing.",
    clinicianTip: "Write for the client who is comparing three profiles on their phone.",
  },
  "solo-practice-intake-template": {
    whenToUse: "First session or async intake before session one — adapt to your jurisdiction.",
    clinicianTip: "Leave clinical diagnosis to your assessment process; intake is breadth, not certainty.",
  },
  "fees-cancellation-telehealth-policy": {
    whenToUse: "Onboarding packet, website policies page, or Practice Room client materials.",
    clinicianTip: "Have a local colleague or insurer review before you rely on it legally.",
  },
  "first-90-days-checklist": {
    whenToUse: "When launching or relaunching solo / small private practice.",
  },
  "session-note-skeleton": {
    whenToUse: "Quick documentation when you do not use an EHR — same day as session.",
    clinicianTip: "Keep objective facts separate from clinical hypotheses.",
  },
  "cognitive-distortions-worksheet": {
    whenToUse: "When clients label thoughts as ‘true’ without naming the thinking pattern.",
  },
  "coping-skills-depression": {
    whenToUse: "Early depression work or between-session menu when activation is low.",
  },
  "supporting-someone-with-depression": {
    whenToUse: "Give to family members when client consents to psychoeducation.",
  },
  "practicing-gratitude": {
    whenToUse: "Behavioral supplement — not instead of processing pain.",
  },
  "rain-mindfulness-worksheet": {
    whenToUse: "Shame-heavy emotions or self-criticism after conflict.",
  },
  "exposure-session-log": {
    whenToUse: "Each exposure homework — pairs with hierarchy or ERP plan.",
  },
  "mens-mental-health-conversation": {
    whenToUse: "Psychoeducation for clients or family around male role stress.",
  },
  "suicide-conversation-starters": {
    whenToUse: "Training supportive others — pair with local crisis resources.",
    clinicianTip: "Use your jurisdiction’s risk assessment protocol in session.",
  },
  "coping-grief-holidays": {
    whenToUse: "Anticipatory grief planning before festivals or family gatherings.",
  },
  "guide-finding-a-therapist": {
    whenToUse: "Share with help-seekers; complements your directory listing.",
  },
  "social-anxiety-reputation-fears": {
    whenToUse: "Social anxiety with strong shame and community reputation themes.",
  },
  "cbt-problem-solving-worksheet": {
    whenToUse: "When worry is partly solvable — visas, exams, finances.",
  },
  "safety-crisis-plan": {
    whenToUse: "Document with client when elevated risk — update regularly.",
  },
  "sleep-hygiene-cbt": {
    whenToUse: "Insomnia maintaining anxiety or depression — CBT-I lite adjunct.",
  },
  "dbt-dear-man": {
    whenToUse: "Assertiveness with family, employer, or partner without aggression.",
  },
  "anger-conflict-family": {
    whenToUse: "Anger dysregulation in intergenerational households.",
  },
  "grief-loss-handout": {
    whenToUse: "Normalization and help-seeking after bereavement or ambiguous loss.",
  },
  "trauma-window-of-tolerance": {
    whenToUse: "Psychoeducation before trauma processing or EMDR/PE prep.",
  },
  "couples-communication-starter": {
    whenToUse: "Homework for couples when flooding blocks dialogue.",
  },
  "affirming-diaspora-care": {
    whenToUse: "Clinician self-audit for culturally affirming practice.",
  },
  "parenting-anger-coping-kids": {
    whenToUse: "Parent coaching for child anger — not child-only therapy.",
  },
  "gratitude-jar-family": {
    whenToUse: "Family ritual homework — low intensity positive focus.",
  },
  "parenting-guide-short": {
    whenToUse: "Parent help-seeking — when to involve child mental health services.",
  },
  "clinician-burnout-checklist": {
    whenToUse: "Monthly private check-in for solo clinicians.",
  },
  "affirming-therapy-spaces-handout": {
    whenToUse: "Setting up or auditing inclusive practice policies.",
  },
  "profile-writing-toolkit": {
    whenToUse: "Before or after directory-profile-worksheet for narrative polish.",
  },
  "dbt-give-fast": {
    whenToUse: "After DEAR MAN when client collapses self-respect or over-apologizes in family conflict.",
    clinicianTip: "Role-play tone — GIVE is often harder than the script words.",
  },
  "cbt-core-beliefs-worksheet": {
    whenToUse: "When thought records repeat the same theme — worth, duty, reputation, belonging.",
  },
  "substance-harm-reduction": {
    whenToUse: "Motivational prep or adjunct when client fears judgment about alcohol or other use.",
    clinicianTip: "Pair with safety plan if overdose or withdrawal risk is present.",
  },
  "self-help-exercises-worksheet": {
    whenToUse: "Between-session homework when client wants a simple menu — not a full CBT protocol yet.",
    clinicianTip: "Pair with behavioral activation if mood is very low; avoid shaming missed days.",
  },
};
