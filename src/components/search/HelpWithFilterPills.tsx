"use client";

import { useMemo, useState } from "react";
import { SEARCH_SPECIALTY_SUGGESTIONS } from "@/lib/search-specialties";

const COLLAPSED = 8;

function sortSpecialties(options: string[]): string[] {
  const set = new Set(options);
  const priority = SEARCH_SPECIALTY_SUGGESTIONS.filter((s) => set.has(s));
  const prioritySet = new Set<string>(SEARCH_SPECIALTY_SUGGESTIONS);
  const rest = [...set].filter((s) => !prioritySet.has(s)).sort();
  return [...priority, ...rest];
}

export default function HelpWithFilterPills({
  options,
  active,
  onToggle,
}: {
  options: string[];
  active: string;
  onToggle: (value: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const sorted = useMemo(() => sortSpecialties(options), [options]);

  const collapsedList = useMemo(() => {
    const base = sorted.slice(0, COLLAPSED);
    if (active && !base.includes(active)) return [...base, active];
    return base;
  }, [sorted, active]);

  const shown = expanded ? sorted : collapsedList;
  const hiddenCount = sorted.length - collapsedList.length;

  const pillStyle = (on: boolean) =>
    on
      ? { background: "var(--teal-700)", borderColor: "var(--teal-700)", color: "white" }
      : { background: "var(--surface)", borderColor: "var(--border-strong)", color: "var(--text-primary)" };

  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {shown.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onToggle(s)}
            className="text-xs px-2.5 py-1 rounded-full border transition-colors text-left"
            style={pillStyle(active === s)}
          >
            {s}
          </button>
        ))}
      </div>
      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="text-xs font-medium mt-2 bg-transparent border-0 cursor-pointer p-0"
          style={{ color: "var(--link)" }}
        >
          {expanded ? "Show fewer" : `+ ${hiddenCount} more`}
        </button>
      )}
    </div>
  );
}
