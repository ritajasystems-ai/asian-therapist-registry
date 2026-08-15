import { Suspense } from "react";
import { createClient } from "@supabase/supabase-js";
import FilterPanel from "@/components/search/FilterPanel";
import RightSidebar from "@/components/search/RightSidebar";
import ResultsGrid from "@/components/search/ResultsGrid";

export const revalidate = 60;

async function getClinicians() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data, error } = await supabase
    .from("clinicians")
    .select("id, slug, full_name, photo_url, clinician_type, bio, city, country, ethnicity, languages, specialties, session_formats, fee_amount, fee_currency, accepting_patients, subscription_tier, verification_status, rating, review_count, years_experience")
    .eq("verification_status", "verified")
    .order("subscription_tier", { ascending: false })
    .limit(50);

  if (error) return null;
  return data ?? [];
}

export default async function SearchPage() {
  const dbClinicians = await getClinicians();

  return (
    <div className="max-w-screen-xl mx-auto px-4 py-4 md:py-6">
      {/* Mobile: results only (filter via header quick-filters) */}
      {/* Desktop: sidebar | results | right-sidebar */}
      <div className="hidden md:grid gap-6" style={{ gridTemplateColumns: "260px 1fr 280px", alignItems: "start" }}>
        <Suspense fallback={null}><FilterPanel dbClinicians={dbClinicians} /></Suspense>
        <Suspense fallback={null}><ResultsGrid dbClinicians={dbClinicians} /></Suspense>
        <RightSidebar />
      </div>

      {/* Mobile layout: results + filter drawer trigger */}
      <div className="md:hidden">
        <Suspense fallback={null}><ResultsGrid dbClinicians={dbClinicians} mobile /></Suspense>
      </div>
    </div>
  );
}
