import { GAP_RESOURCES } from "@/lib/resources/manifest-gap";
import { PHASE3_RESOURCES } from "@/lib/resources/manifest-phase3";
import { withDownloadPaths } from "@/lib/resources/manifest-helpers";

export type {
  ResourceAsset,
  ResourceCategory,
  ResourceTier,
} from "@/lib/resources/manifest-types";

import type { ResourceAsset, ResourceCategory, ResourceTier } from "@/lib/resources/manifest-types";

export const CATEGORY_LABELS: Record<ResourceCategory, string> = {
  anxiety: "Anxiety & worry",
  depression: "Depression & mood",
  cbt: "CBT & thoughts",
  ocd: "OCD & compulsions",
  phobia: "Phobia & fears",
  dbt: "DBT skills",
  mindfulness: "Mindfulness & grounding",
  "family-culture": "Family & culture",
  parenting: "Parenting",
  guides: "Guides & psychoeducation",
  safety: "Safety & crisis",
  trauma: "Trauma & PTSD",
  "practice-ops": "Practice operations",
};

/** Shown on hub cards — download/print always requires free clinician account. */
export const RESOURCE_FORMAT_LABELS = ["Print / PDF", "PDF", "Word"] as const;

function clinical(
  partial: Omit<ResourceAsset, "tier" | "audience"> & { audience?: ResourceAsset["audience"] },
): ResourceAsset {
  return withDownloadPaths({
    tier: "clinical",
    audience: partial.audience ?? "both",
    ...partial,
  });
}

function practice(partial: Omit<ResourceAsset, "tier">): ResourceAsset {
  return withDownloadPaths({
    tier: "practice",
    requiresAuthToView: true,
    requiresClinicianLogin: true,
    ...partial,
  });
}

export const RESOURCES: ResourceAsset[] = [
  // —— CBT core ——
  clinical({
    slug: "automatic-thought-record",
    title: "Automatic thought record",
    excerpt:
      "Identify triggers, automatic thoughts, and balanced alternatives — with examples that reflect family pressure and shame.",
    category: "cbt",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["CBT", "thoughts", "worksheet", "depression", "anxiety"],
  }),
  clinical({
    slug: "challenging-negative-thoughts",
    title: "Challenging negative thoughts",
    excerpt: "Courtroom-style evidence for and against hot thoughts — for low mood and self-criticism.",
    category: "cbt",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["CBT", "depression", "thoughts", "worksheet"],
  }),
  clinical({
    slug: "decatastrophizing-worksheet",
    title: "Decatastrophizing worksheet",
    excerpt: "Separate worst-case story from likely outcome — for worry, panic, and family ‘what if’ spirals.",
    category: "cbt",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["CBT", "anxiety", "worry", "catastrophizing"],
  }),
  // —— Anxiety ——
  clinical({
    slug: "worry-exploration",
    title: "Exploring your worries",
    excerpt: "Structured worry time: probability, evidence, and coping — for GAD-style rumination.",
    category: "anxiety",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["anxiety", "worry", "CBT", "worksheet"],
  }),
  clinical({
    slug: "anxiety-coping-skills",
    title: "Anxiety coping skills checklist",
    excerpt: "Breathing, grounding, thought skills, and when to use each — client-friendly one-pager.",
    category: "anxiety",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["anxiety", "coping", "CBT", "skills"],
  }),
  clinical({
    slug: "panic-body-sensations-log",
    title: "Panic & body sensations log",
    excerpt: "Track triggers, body cues, and feared outcomes — foundation for interoceptive work.",
    category: "anxiety",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["anxiety", "panic", "CBT", "exposure"],
  }),
  clinical({
    slug: "exposure-hierarchy",
    title: "Exposure hierarchy (SUDS)",
    excerpt: "Rank feared situations 0–100 and plan gradual steps — anxiety, OCD, and phobias.",
    category: "anxiety",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["CBT", "exposure", "anxiety", "phobia", "OCD"],
  }),
  // —— Depression ——
  clinical({
    slug: "behavioral-activation-planner",
    title: "Behavioral activation week planner",
    excerpt: "Schedule connection, rest, movement, and values — not productivity-only activation.",
    category: "depression",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["depression", "activation", "CBT", "planner"],
  }),
  clinical({
    slug: "activity-mood-log",
    title: "Activity & mood log",
    excerpt: "Link what you do with mood before/after — classic CBT behavioral monitoring.",
    category: "depression",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["depression", "CBT", "monitoring", "mood"],
  }),
  clinical({
    slug: "depression-psychoeducation",
    title: "Understanding depression (handout)",
    excerpt: "Plain-language psychoeducation: symptoms, culture, help-seeking, and what therapy can do.",
    category: "depression",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["depression", "psychoeducation", "CBT"],
  }),
  // —— OCD ——
  clinical({
    slug: "ocd-intrusive-thoughts-psychoeducation",
    title: "Intrusive thoughts vs you (OCD psychoeducation)",
    excerpt: "Normalize ego-dystonic thoughts; introduce obsession–compulsion loop without reassurance.",
    category: "ocd",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["OCD", "CBT", "ERP", "psychoeducation", "intrusive thoughts"],
  }),
  clinical({
    slug: "erp-exposure-response-log",
    title: "ERP exposure & response prevention log",
    excerpt: "Log trigger, obsession, ritual, exposure task, and anxiety peak — core ERP homework.",
    category: "ocd",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["OCD", "ERP", "CBT", "exposure", "compulsions"],
  }),
  clinical({
    slug: "compulsion-delay-plan",
    title: "Compulsion delay & alternative plan",
    excerpt: "Gradual ritual delay with scripted responses — for washing, checking, mental rituals.",
    category: "ocd",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["OCD", "CBT", "ERP", "compulsions"],
  }),
  // —— Phobia ——
  clinical({
    slug: "phobia-fear-ladder",
    title: "Phobia fear ladder",
    excerpt: "Stepwise exposure for specific phobias (heights, blood, flying, animals) with SUDS ratings.",
    category: "phobia",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["phobia", "CBT", "exposure", "fear"],
  }),
  clinical({
    slug: "safety-behaviors-phobia",
    title: "Safety behaviors & phobia maintenance",
    excerpt: "Identify avoidance and safety behaviors that keep fear going — prep for exposure.",
    category: "phobia",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["phobia", "CBT", "avoidance", "exposure"],
  }),
  // —— DBT ——
  clinical({
    slug: "dbt-distress-tolerance-tipp",
    title: "DBT distress tolerance: TIPP",
    excerpt: "Temperature, intense exercise, paced breathing, progressive relaxation — crisis survival.",
    category: "dbt",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["DBT", "distress tolerance", "anxiety", "crisis skills"],
  }),
  clinical({
    slug: "dbt-stop-skill",
    title: "DBT STOP skill",
    excerpt: "Stop, Take a step back, Observe, Proceed mindfully — impulsivity and conflict moments.",
    category: "dbt",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["DBT", "mindfulness", "emotion regulation"],
  }),
  clinical({
    slug: "dbt-diary-card",
    title: "DBT diary card (blank week)",
    excerpt: "Track urges, skills used, and mood — weekly template for DBT-informed therapy.",
    category: "dbt",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["DBT", "monitoring", "skills", "diary card"],
  }),
  clinical({
    slug: "dbt-wise-mind",
    title: "Wise mind worksheet",
    excerpt: "Map emotion mind vs reasonable mind toward wise-mind decisions — values and family duty included.",
    category: "dbt",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["DBT", "wise mind", "emotion regulation"],
  }),
  clinical({
    slug: "dbt-emotion-identification",
    title: "Name the emotion (DBT)",
    excerpt: "Prompts for body cues, urges, and effective action — before problem-solving or conflict.",
    category: "dbt",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["DBT", "emotions", "regulation", "mindfulness"],
  }),
  // —— Mindfulness / culture ——
  clinical({
    slug: "grounding-54321",
    title: "Grounding: 5-4-3-2-1 & breath",
    excerpt: "Senses scan plus paced breathing for acute stress — pairs with CBT and DBT.",
    category: "mindfulness",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["grounding", "anxiety", "mindfulness", "DBT"],
  }),
  clinical({
    slug: "talking-to-family-about-therapy",
    title: "Talking to family about therapy",
    excerpt: "Stigma, privacy, and scripts for Asian/diaspora families.",
    category: "family-culture",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    audience: "client",
    tags: ["family", "stigma", "psychoeducation"],
  }),
  // —— Practice ops ——
  practice({
    slug: "directory-profile-worksheet",
    title: "AsianTherapist profile worksheet",
    excerpt: "Draft listing copy before you publish.",
    category: "practice-ops",
    audience: "clinician",
    pageCount: 3,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["listing", "marketing", "profile"],
  }),
  practice({
    slug: "solo-practice-intake-template",
    title: "Solo practice intake questionnaire",
    excerpt: "Intake sections including culture, migration, and goals.",
    category: "practice-ops",
    audience: "clinician",
    pageCount: 4,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["intake", "template", "private practice"],
  }),
  practice({
    slug: "fees-cancellation-telehealth-policy",
    title: "Fees, cancellation & telehealth policy template",
    excerpt: "Starting-point policy language for solo clinicians.",
    category: "practice-ops",
    audience: "clinician",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["fees", "telehealth", "policy"],
  }),
  practice({
    slug: "first-90-days-checklist",
    title: "New private practice — first 90 days",
    excerpt: "Launch checklist: verification, listing, supervision, caseload.",
    category: "practice-ops",
    audience: "clinician",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["checklist", "private practice"],
  }),
  practice({
    slug: "session-note-skeleton",
    title: "Session note skeleton (SOAP / DAP)",
    excerpt: "Lightweight documentation without an EHR.",
    category: "practice-ops",
    audience: "clinician",
    pageCount: 1,
    languages: ["English"],
    updatedAt: "2026-10-16",
    tags: ["documentation", "SOAP", "DAP"],
  }),
  ...GAP_RESOURCES,
  ...PHASE3_RESOURCES,
];

export function getResourceBySlug(slug: string): ResourceAsset | undefined {
  return RESOURCES.find((r) => r.slug === slug);
}

export function getResourcesByTier(tier: ResourceTier): ResourceAsset[] {
  return RESOURCES.filter((r) => r.tier === tier);
}

export function resourceNeedsAuthToView(r: ResourceAsset): boolean {
  return Boolean(r.requiresAuthToView ?? r.requiresClinicianLogin);
}
