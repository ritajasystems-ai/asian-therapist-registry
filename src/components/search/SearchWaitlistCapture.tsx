"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

function filterSummary(params: URLSearchParams): string {
  const parts: string[] = [];
  for (const key of ["ethnicity", "language", "country", "specialty", "type", "location", "q"] as const) {
    const v = params.get(key);
    if (v?.trim()) parts.push(`${key}=${v.trim()}`);
  }
  return parts.join("; ") || "general search";
}

export default function SearchWaitlistCapture() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErr("");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        name: name.trim() || null,
        country: "Search alert",
        city: filterSummary(searchParams),
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setErr(typeof data.error === "string" ? data.error : "Could not join waitlist.");
      setStatus("error");
      return;
    }
    setStatus("done");
  }

  if (status === "done") {
    return (
      <p className="text-sm font-medium mb-0" style={{ color: "var(--accent-emphasis)" }}>
        You&apos;re on the list — we&apos;ll email you when a matching clinician joins.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="w-full max-w-md flex flex-col gap-3 mt-2">
      <p className="text-xs m-0" style={{ color: "var(--text-muted)" }}>
        No match today? Get notified when someone listing your criteria joins.
      </p>
      <input
        type="text"
        aria-label="Your name (optional)"
        placeholder="Your name (optional)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
        style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
      />
      <input
        type="email"
        aria-label="Email"
        required
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
        style={{ borderColor: "var(--border)", background: "var(--ground)", color: "var(--text-primary)" }}
      />
      {err && <p className="text-xs m-0" style={{ color: "#E53E3E" }}>{err}</p>}
      <button
        type="submit"
        disabled={status === "loading"}
        className="text-sm font-medium text-white px-5 py-2.5 rounded-lg border-0 cursor-pointer disabled:opacity-60"
        style={{ background: "var(--saffron)" }}
      >
        {status === "loading" ? "Joining…" : "Notify me"}
      </button>
    </form>
  );
}
