"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "asiantherapist.saved-slugs";

function readSaved(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function writeSaved(slugs: string[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  window.dispatchEvent(new CustomEvent("at-saved-change"));
}

export function getSavedTherapistSlugs(): string[] {
  return readSaved();
}

export default function SaveTherapistButton({
  slug,
  className,
  showLabel,
}: {
  slug: string;
  className?: string;
  showLabel?: boolean;
}) {
  const [saved, setSaved] = useState(false);

  const sync = useCallback(() => {
    setSaved(readSaved().includes(slug));
  }, [slug]);

  useEffect(() => {
    sync();
    window.addEventListener("at-saved-change", sync);
    return () => window.removeEventListener("at-saved-change", sync);
  }, [sync]);

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const list = readSaved();
    if (list.includes(slug)) {
      writeSaved(list.filter((s) => s !== slug));
    } else {
      writeSaved([slug, ...list].slice(0, 50));
    }
    sync();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={className}
      aria-pressed={saved}
      aria-label={saved ? "Remove from saved therapists" : "Save therapist"}
      title={saved ? "Saved" : "Save for later"}
      style={{
        border: "1px solid var(--border)",
        background: saved ? "rgba(232,160,74,0.15)" : "var(--surface)",
        color: saved ? "var(--saffron)" : "var(--text-secondary)",
        borderRadius: 8,
        width: showLabel ? "auto" : 36,
        height: showLabel ? "auto" : 36,
        padding: showLabel ? "8px 14px" : 0,
        gap: showLabel ? 8 : 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        fontSize: showLabel ? 13 : undefined,
        fontWeight: showLabel ? 500 : undefined,
      }}
    >
      <span style={{ fontSize: 16, lineHeight: 1 }}>{saved ? "♥" : "♡"}</span>
      {showLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
