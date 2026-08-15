"use client";
import { useRouter, useSearchParams } from "next/navigation";

export default function FilterPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const formatFilter = searchParams.get("format") ?? "";
  const acceptingFilter = searchParams.get("accepting") === "true";

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) params.delete(key);
    else params.set(key, value);
    router.push(`/search?${params.toString()}`);
  }

  function toggleFormat(value: "online" | "in_person") {
    setParam("format", formatFilter === value ? null : value);
  }

  function toggleAccepting() {
    setParam("accepting", acceptingFilter ? null : "true");
  }

  return (
    <aside className="sticky rounded-2xl border overflow-hidden" style={{ top: 100, background: "var(--surface)", borderColor: "var(--border)" }}>
      <div className="px-4 py-3 border-b text-xs font-medium tracking-widest uppercase" style={{ background: "var(--teal-50)", borderColor: "var(--border)", color: "var(--teal-500)" }}>
        Refine results
      </div>

      {/* Session type */}
      <div className="px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Session type</div>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
            <input type="checkbox" checked={formatFilter === "online"} onChange={() => toggleFormat("online")} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
            Online video
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
            <input type="checkbox" checked={formatFilter === "in_person"} onChange={() => toggleFormat("in_person")} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
            In-person
          </label>
        </div>
      </div>

      {/* Availability */}
      <div className="px-4 py-4">
        <div className="text-xs font-medium uppercase tracking-wider mb-3" style={{ color: "var(--text-secondary)" }}>Availability</div>
        <label className="flex items-center gap-2 text-xs cursor-pointer" style={{ color: "var(--text-secondary)" }}>
          <input type="checkbox" checked={acceptingFilter} onChange={toggleAccepting} className="w-3.5 h-3.5" style={{ accentColor: "var(--teal-500)" }} />
          Accepting new patients
        </label>
      </div>
    </aside>
  );
}
