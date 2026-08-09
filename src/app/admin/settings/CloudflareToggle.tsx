"use client";
import { useState, useTransition } from "react";

const S = {
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 20 },
  cardHead: { padding: "14px 20px", borderBottom: "1px solid #2E4055" },
  row: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, padding: "16px 20px" } as React.CSSProperties,
};

export default function CloudflareToggle({ initial }: { initial: boolean }) {
  const [enabled, setEnabled] = useState(initial);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    const next = !enabled;
    startTransition(async () => {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "cloudflare_enabled", value: String(next) }),
      });
      if (res.ok) {
        setEnabled(next);
        setError(null);
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.error ?? "Failed to save");
      }
    });
  }

  return (
    <div style={S.card}>
      <div style={S.cardHead}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>🛡 Cloudflare Turnstile (Bot Protection)</div>
        <div style={{ fontSize: 11, color: "#526070", marginTop: 3 }}>
          When enabled, all signup and login forms require a Turnstile CAPTCHA challenge before submission.
          Requires <code style={{ color: "#8CA0B5" }}>CLOUDFLARE_TURNSTILE_SECRET</code> and{" "}
          <code style={{ color: "#8CA0B5" }}>NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY</code> set in Vercel env vars.
        </div>
      </div>
      <div style={S.row}>
        <div>
          <div style={{ fontSize: 13, color: "#E8EDF3" }}>Turnstile CAPTCHA on signup & login</div>
          <div style={{ fontSize: 11, color: enabled ? "#34D399" : "#526070", marginTop: 2 }}>
            {enabled ? "Active — bots blocked at signup/login" : "Disabled — forms have no CAPTCHA"}
          </div>
          {error && <div style={{ fontSize: 11, color: "#F43F5E", marginTop: 4 }}>{error}</div>}
        </div>
        <button
          onClick={toggle}
          disabled={pending}
          style={{
            padding: "8px 20px",
            borderRadius: 6,
            border: "none",
            cursor: pending ? "not-allowed" : "pointer",
            fontWeight: 600,
            fontSize: 13,
            background: enabled ? "#F43F5E" : "#10B981",
            color: "#fff",
            opacity: pending ? 0.7 : 1,
            transition: "background 0.15s",
            whiteSpace: "nowrap",
          }}
        >
          {pending ? "Saving…" : enabled ? "Disable" : "Enable"}
        </button>
      </div>
      <div style={{ padding: "0 20px 14px", borderTop: "1px solid #253347" }}>
        <div style={{ fontSize: 11, color: "#526070", paddingTop: 12 }}>
          Setup: create a free site on{" "}
          <span style={{ color: "#8CA0B5" }}>dash.cloudflare.com → Turnstile</span>, copy the Site Key to{" "}
          <code style={{ color: "#8CA0B5" }}>NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY</code> and the Secret Key to{" "}
          <code style={{ color: "#8CA0B5" }}>CLOUDFLARE_TURNSTILE_SECRET</code> in Vercel, then enable here.
        </div>
      </div>
    </div>
  );
}
