"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "at-crisis-banner-dismissed";

export default function CrisisBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) !== "1") setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div
      className="px-4 py-2.5 text-center text-xs sm:text-sm leading-snug border-b"
      style={{
        background: "rgba(229, 62, 62, 0.08)",
        borderColor: "rgba(229, 62, 62, 0.25)",
        color: "var(--text-primary)",
      }}
      role="status"
    >
      <span>
        <strong>In an emergency</strong> — call your local emergency number or go to the nearest hospital.{" "}
        AsianTherapist is a directory, not crisis care.{" "}
        <Link href="/start" className="font-semibold underline" style={{ color: "var(--link)" }}>
          Crisis helplines by country →
        </Link>
      </span>
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.setItem(STORAGE_KEY, "1");
          } catch {
            /* ignore */
          }
          setVisible(false);
        }}
        className="ml-3 text-xs underline opacity-70 hover:opacity-100 border-0 bg-transparent cursor-pointer"
        style={{ color: "var(--text-secondary)" }}
        aria-label="Dismiss crisis notice"
      >
        Dismiss
      </button>
    </div>
  );
}
