/** Languages a clinician can offer therapy in. Shared by signup and edit-profile. */
export const CLINICIAN_LANGUAGES = [
  "Nepali", "Hindi", "Mandarin", "Cantonese", "Bengali", "Urdu", "Punjabi", "Tamil", "Telugu",
  "Marathi", "Korean", "Japanese", "Tagalog", "Vietnamese", "Thai", "Malay", "Indonesian",
  "Sinhala", "Burmese", "Farsi", "Khmer", "English", "Other",
];

/** Keep only known language names, de-duplicated. Returns [] for anything that is not an array. */
export function cleanLanguages(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const allowed = new Set(CLINICIAN_LANGUAGES);
  return [...new Set(value.filter((v): v is string => typeof v === "string" && allowed.has(v)))];
}

/** Trim a free-text city; null when empty. Capped so a pasted paragraph cannot land in the field. */
export function cleanCity(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const city = value.replace(/\s+/g, " ").trim().slice(0, 80);
  return city || null;
}
