"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getSavedTherapistSlugs } from "@/components/search/SaveTherapistButton";

export default function SavedTherapistsStrip() {
  const searchParams = useSearchParams();
  const savedOnly = searchParams.get("saved") === "1";
  const [count, setCount] = useState(0);

  const sync = useCallback(() => setCount(getSavedTherapistSlugs().length), []);

  useEffect(() => {
    sync();
    window.addEventListener("at-saved-change", sync);
    return () => window.removeEventListener("at-saved-change", sync);
  }, [sync]);

  if (count === 0 && !savedOnly) return null;

  const params = new URLSearchParams(searchParams.toString());
  if (savedOnly) params.delete("saved");
  else params.set("saved", "1");

  return (
    <div
      className="flex flex-wrap items-center gap-2 mb-4 text-sm"
      style={{ color: "var(--text-secondary)" }}
    >
      <span>Saved therapists ({count})</span>
      {count > 0 && (
        <Link
          href={`/search?${params.toString()}`}
          className="text-xs font-medium px-3 py-1 rounded-full border no-underline"
          style={{
            borderColor: savedOnly ? "var(--saffron)" : "var(--border)",
            background: savedOnly ? "rgba(232,160,74,0.12)" : "var(--surface)",
            color: savedOnly ? "var(--saffron)" : "var(--link)",
          }}
        >
          {savedOnly ? "Show all results" : "View saved only"}
        </Link>
      )}
    </div>
  );
}
