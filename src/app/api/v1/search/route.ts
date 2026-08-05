import { NextRequest, NextResponse } from "next/server";

// Public search API — used for AI discoverability (ChatGPT plugins, Perplexity, etc.)
const mockClinicians = [
  {
    id: "1",
    name: "Dr. Riya Pradhan",
    slug: "dr-riya-pradhan",
    type: "psychologist",
    ethnicity: ["Nepali"],
    languages: ["Nepali", "Hindi", "English"],
    specialties: ["Anxiety", "Trauma", "Cultural identity"],
    location: { city: "Kathmandu", country: "Nepal" },
    online: true,
    fee: { amount: 1800, currency: "NPR" },
    rating: 4.9,
    reviews: 38,
    accepting: true,
    profile_url: "/therapists/dr-riya-pradhan",
  },
  {
    id: "2",
    name: "Dr. Sunita Acharya",
    slug: "dr-sunita-acharya",
    type: "psychiatrist",
    ethnicity: ["South Asian", "Indian"],
    languages: ["Hindi", "English"],
    specialties: ["Depression", "Immigration stress"],
    location: { city: "London", country: "GB" },
    online: true,
    fee: { amount: 80, currency: "GBP" },
    rating: 4.7,
    reviews: 21,
    accepting: true,
    profile_url: "/therapists/dr-sunita-acharya",
  },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.toLowerCase() ?? "";
  const country = searchParams.get("country")?.toLowerCase();
  const ethnicity = searchParams.get("ethnicity")?.toLowerCase();
  const language = searchParams.get("language")?.toLowerCase();
  const type = searchParams.get("type")?.toLowerCase();

  let results = mockClinicians;

  if (query) {
    results = results.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.specialties.some((s) => s.toLowerCase().includes(query)) ||
        c.ethnicity.some((e) => e.toLowerCase().includes(query))
    );
  }
  if (country) results = results.filter((c) => c.location.country.toLowerCase() === country);
  if (ethnicity) results = results.filter((c) => c.ethnicity.some((e) => e.toLowerCase().includes(ethnicity)));
  if (language) results = results.filter((c) => c.languages.some((l) => l.toLowerCase().includes(language)));
  if (type) results = results.filter((c) => c.type === type);

  return NextResponse.json({
    total: results.length,
    results,
    _note: "AsianTherapist public search API. Connect via ChatGPT plugin or direct API call.",
  });
}
