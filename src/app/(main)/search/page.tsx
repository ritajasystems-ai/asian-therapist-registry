import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { searchMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = searchMetadata;
import FilterPanel from "@/components/search/FilterPanel";
import RightSidebar from "@/components/search/RightSidebar";
import ResultsGrid from "@/components/search/ResultsGrid";
import SearchSpotlight from "@/components/search/SearchSpotlight";
import SavedTherapistsStrip from "@/components/search/SavedTherapistsStrip";
import { getInquiryStatsBatch } from "@/lib/inquiry-stats";
import { tryGetAdminSupabase } from "@/lib/admin-auth";
import { getBooksOnlineIds } from "@/lib/ritaja-link/booking-view";

export const revalidate = 0;

async function getClinicians() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data, error } = await supabase
    .from("clinicians")
    .select("id, slug, full_name, photo_url, clinician_type, bio, city, country, ethnicity, languages, specialties, session_formats, fee_amount, fee_currency, accepting_patients, subscription_tier, verification_status, rating, review_count, years_experience")
    .eq("verification_status", "verified")
    .is("deleted_at", null)
    .order("subscription_tier", { ascending: false })
    .limit(50);

  if (error) return null;
  return data ?? [];
}

export default async function SearchPage() {
  const dbClinicians = await getClinicians();
  const inquiryStatsById = await getInquiryStatsBatch((dbClinicians ?? []).map((c) => c.id));
  const adminSb = tryGetAdminSupabase();
  const booksOnlineIds = adminSb ? [...(await getBooksOnlineIds(adminSb, (dbClinicians ?? []).map((c) => c.id)))] : [];

  return (
    <div className="search-directory-page max-w-screen-xl mx-auto px-4 py-4 md:py-6">
      <SearchSpotlight clinicians={dbClinicians ?? []} />
      <Suspense fallback={null}>
        <SavedTherapistsStrip />
      </Suspense>

      <div className="hidden md:grid gap-6 mt-4" style={{ gridTemplateColumns: "260px 1fr 280px", alignItems: "start" }}>
        <Suspense fallback={null}><FilterPanel dbClinicians={dbClinicians} /></Suspense>
        <Suspense fallback={null}>
          <ResultsGrid dbClinicians={dbClinicians} inquiryStatsById={inquiryStatsById} booksOnlineIds={booksOnlineIds} />
        </Suspense>
        <RightSidebar />
      </div>

      <div className="md:hidden">
        <Suspense fallback={null}>
          <ResultsGrid dbClinicians={dbClinicians} inquiryStatsById={inquiryStatsById} booksOnlineIds={booksOnlineIds} mobile />
        </Suspense>
      </div>
    </div>
  );
}
