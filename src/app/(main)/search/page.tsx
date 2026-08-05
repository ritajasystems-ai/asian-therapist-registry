import FilterPanel from "@/components/search/FilterPanel";
import ResultsGrid from "@/components/search/ResultsGrid";
import RightSidebar from "@/components/search/RightSidebar";

export default function SearchPage() {
  return (
    <div className="max-w-screen-xl mx-auto px-6 py-6 grid gap-6" style={{ gridTemplateColumns: "260px 1fr 280px", alignItems: "start" }}>
      <FilterPanel />
      <ResultsGrid />
      <RightSidebar />
    </div>
  );
}
