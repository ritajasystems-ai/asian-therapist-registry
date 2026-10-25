import type { ResourceAsset } from "@/lib/resources/manifest-types";
import { withDownloadPaths } from "@/lib/resources/manifest-helpers";

function clinical(
  partial: Omit<ResourceAsset, "tier" | "audience"> & { audience?: ResourceAsset["audience"] },
): ResourceAsset {
  return withDownloadPaths({
    tier: "clinical",
    audience: partial.audience ?? "both",
    ...partial,
  });
}

/** Phase 3 — additional worksheets from gap backlog. */
export const PHASE3_RESOURCES: ResourceAsset[] = [
  clinical({
    slug: "dbt-give-fast",
    title: "DBT GIVE & FAST (relationship effectiveness)",
    excerpt:
      "GIVE for keeping relationships; FAST for self-respect — pair with DEAR MAN for difficult family or workplace talks.",
    category: "dbt",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    relatedSlugs: ["dbt-dear-man", "anger-conflict-family", "couples-communication-starter"],
    tags: ["DBT", "GIVE", "FAST", "communication", "relationships"],
  }),
  clinical({
    slug: "cbt-core-beliefs-worksheet",
    title: "Core beliefs & intermediate beliefs (CBT)",
    excerpt:
      "Map hot thought → underlying rule → core belief — with examples around worth, duty, and reputation.",
    category: "cbt",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    relatedSlugs: [
      "automatic-thought-record",
      "challenging-negative-thoughts",
      "cognitive-distortions-worksheet",
    ],
    tags: ["CBT", "core beliefs", "schema", "thoughts", "worksheet"],
  }),
  clinical({
    slug: "substance-harm-reduction",
    title: "Substance use — harm reduction & help-seeking",
    excerpt:
      "Non-judgmental psychoeducation: safer use ideas, when to seek care, and family shame without enabling harm.",
    category: "guides",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    audience: "both",
    publicFullView: true,
    relatedSlugs: ["safety-crisis-plan", "mens-mental-health-conversation", "guide-finding-a-therapist"],
    tags: ["substances", "harm reduction", "alcohol", "psychoeducation", "safety"],
  }),
  clinical({
    slug: "self-help-exercises-worksheet",
    title: "Self-help exercises (daily coping menu)",
    excerpt:
      "GoodTherapy-style menu: pick 2–3 skills for the week — movement, connection, structure, and rest without toxic productivity.",
    category: "mindfulness",
    pageCount: 2,
    languages: ["English"],
    updatedAt: "2026-10-16",
    publicFullView: true,
    relatedSlugs: ["anxiety-coping-skills", "behavioral-activation-planner", "practicing-gratitude"],
    tags: ["self-help", "coping", "depression", "anxiety", "worksheet"],
  }),
];
