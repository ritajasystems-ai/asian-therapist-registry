/** Common issues for search header + filters (aligned with signup specialties). */
export const SEARCH_SPECIALTY_SUGGESTIONS = [
  "Anxiety & stress",
  "Depression",
  "Trauma & PTSD",
  "Cultural identity",
  "Family conflict",
  "Immigration stress",
  "Couples therapy",
  "ADHD",
  "Grief & loss",
  "OCD",
] as const;

export type SearchSpecialtySuggestion = (typeof SEARCH_SPECIALTY_SUGGESTIONS)[number];
