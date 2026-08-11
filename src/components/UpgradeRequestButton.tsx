"use client";
import { useState } from "react";

export default function UpgradeRequestButton({
  tier,
  label,
  highlight,
}: {
  tier: string;
  label: string;
  highlight: boolean;
}) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleClick() {
    setState("loading");
    try {
      const res = await fetch("/api/upgrade-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requested_tier: tier }),
      });
      if (res.ok) {
        setState("done");
      } else {
        setState("error");
      }
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div
        className="block w-full text-center text-sm font-medium py-3 rounded-xl"
        style={{
          background: "rgba(16,185,129,0.12)",
          color: "#10B981",
          border: "1.5px solid rgba(16,185,129,0.3)",
        }}
      >
        ✓ Request sent — we&apos;ll email you within 24h
      </div>
    );
  }

  if (state === "error") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div className="block w-full text-center text-xs py-2 rounded-xl" style={{ color: "#F43F5E" }}>
          Something went wrong.
        </div>
        <a
          href={`mailto:support@asiantherapist.app?subject=Upgrade%20to%20${encodeURIComponent(label)}`}
          className="block w-full text-center text-sm font-medium py-3 rounded-xl no-underline"
          style={{
            background: highlight ? "var(--saffron)" : "transparent",
            color: highlight ? "#fff" : "var(--teal-500)",
            border: highlight ? "none" : "1.5px solid var(--teal-500)",
          }}
        >
          Email us instead →
        </a>
      </div>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={state === "loading"}
      className="block w-full text-center text-sm font-medium py-3 rounded-xl transition-opacity hover:opacity-90"
      style={{
        background: highlight ? "var(--saffron)" : "transparent",
        color: highlight ? "#fff" : "var(--teal-500)",
        border: highlight ? "none" : "1.5px solid var(--teal-500)",
        cursor: state === "loading" ? "not-allowed" : "pointer",
        opacity: state === "loading" ? 0.7 : 1,
        width: "100%",
        fontFamily: "inherit",
        fontSize: "0.875rem",
        fontWeight: 500,
      }}
    >
      {state === "loading" ? "Sending request…" : label}
    </button>
  );
}
