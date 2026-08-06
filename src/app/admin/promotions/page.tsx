"use client";
import { useState, useEffect } from "react";

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 12, overflow: "hidden" as const, marginBottom: 24 } as React.CSSProperties,
  cardHead: { padding: "16px 20px", borderBottom: "1px solid #2E4055" } as React.CSSProperties,
  label: { fontSize: 12, fontWeight: 600, color: "#526070", marginBottom: 8, display: "block" } as React.CSSProperties,
  input: { width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #2E4055", background: "#0F1623", color: "#E8EDF3", fontSize: 13, boxSizing: "border-box" as const },
};

interface Settings {
  free_premium_enabled: boolean;
  free_premium_until: string | null;
  free_premium_label: string | null;
  updated_at?: string;
  updated_by?: string;
}

function isActive(s: Settings): boolean {
  if (!s.free_premium_enabled) return false;
  if (!s.free_premium_until) return true;
  return new Date(s.free_premium_until) > new Date();
}

function fmtDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

export default function PromotionsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [until, setUntil] = useState("");
  const [label, setLabel] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/admin/promotions")
      .then(r => r.json())
      .then(({ settings: s }) => {
        if (!s) return;
        setSettings(s);
        setEnabled(s.free_premium_enabled ?? false);
        // Convert stored ISO to local datetime-local string for the input
        if (s.free_premium_until) {
          const d = new Date(s.free_premium_until);
          const pad = (n: number) => String(n).padStart(2, "0");
          setUntil(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`);
        }
        setLabel(s.free_premium_label ?? "");
      });
  }, []);

  async function handleSave() {
    setSaving(true);
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        free_premium_enabled: enabled,
        free_premium_until: until ? new Date(until).toISOString() : null,
        free_premium_label: label.trim() || null,
      }),
    });
    setSaving(false);
    if (res.ok) {
      // Re-fetch to update the "last changed by" info
      const { settings: s } = await res.json().catch(() => ({}));
      if (s) setSettings(s);
      setToast("Saved");
      setTimeout(() => setToast(""), 2500);
    } else {
      setToast("Save failed");
    }
  }

  const active = settings ? isActive({ free_premium_enabled: enabled, free_premium_until: until ? new Date(until).toISOString() : null, free_premium_label: label }) : false;

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Promotions</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>Control free premium access for all clinicians</div>
      </div>

      <div style={S.content}>
        {/* Status banner */}
        <div style={{
          borderRadius: 12,
          padding: "16px 20px",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: active ? "rgba(16,185,129,0.1)" : "rgba(100,116,139,0.1)",
          border: `1px solid ${active ? "rgba(16,185,129,0.3)" : "rgba(100,116,139,0.2)"}`,
        }}>
          <div style={{
            width: 10, height: 10, borderRadius: "50%", flexShrink: 0,
            background: active ? "#10B981" : "#64748B",
            boxShadow: active ? "0 0 8px rgba(16,185,129,0.6)" : "none",
          }} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: active ? "#10B981" : "#64748B" }}>
              {active ? "Free premium is ACTIVE" : "Free premium is INACTIVE"}
            </div>
            <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>
              {active
                ? settings?.free_premium_until
                  ? `Expires ${fmtDate(settings.free_premium_until)}`
                  : "No expiry set — runs indefinitely until turned off"
                : "All clinicians are on their subscribed tier"}
            </div>
          </div>
        </div>

        {/* Main control */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Free Premium Period</div>
            <div style={{ fontSize: 11, color: "#526070", marginTop: 3 }}>
              When enabled, every clinician gets full premium features regardless of their subscription tier.
              Photos, social links, priority placement, direct contact — all unlocked.
            </div>
          </div>
          <div style={{ padding: "20px" }}>
            {/* Toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", borderRadius: 10, background: "#0F1623", border: "1px solid #2E4055", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: "#E8EDF3" }}>Enable free premium</div>
                <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>All tiers treated as Professional/Featured</div>
              </div>
              <button
                onClick={() => setEnabled(!enabled)}
                style={{
                  width: 48, height: 26, borderRadius: 13, border: "none", cursor: "pointer", position: "relative",
                  background: enabled ? "#10B981" : "#2E4055", transition: "background 0.2s",
                }}
              >
                <div style={{
                  position: "absolute", top: 3, left: enabled ? 25 : 3,
                  width: 20, height: 20, borderRadius: "50%", background: "#fff",
                  transition: "left 0.2s",
                }} />
              </button>
            </div>

            {/* Expiry date */}
            <div style={{ marginBottom: 16 }}>
              <label style={S.label}>Expires at (leave blank for no expiry)</label>
              <input
                type="datetime-local"
                value={until}
                onChange={e => setUntil(e.target.value)}
                style={S.input}
              />
              <div style={{ fontSize: 11, color: "#526070", marginTop: 6 }}>
                When this time passes the promotion auto-expires — no manual action needed.
              </div>
            </div>

            {/* Label */}
            <div style={{ marginBottom: 24 }}>
              <label style={S.label}>Internal label (optional)</label>
              <input
                type="text"
                value={label}
                onChange={e => setLabel(e.target.value)}
                placeholder="e.g. Launch special — Aug 2026"
                style={S.input}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  background: saving ? "#2E4055" : "#2E8B9A", color: "#fff", border: "none",
                  borderRadius: 8, padding: "10px 24px", fontSize: 13, fontWeight: 600,
                  cursor: saving ? "not-allowed" : "pointer",
                }}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
              {toast && (
                <span style={{ fontSize: 13, color: toast === "Saved" ? "#10B981" : "#F43F5E" }}>
                  {toast}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Last changed */}
        {settings?.updated_by && (
          <div style={{ fontSize: 12, color: "#526070" }}>
            Last changed by <span style={{ color: "#8CA0B5" }}>{settings.updated_by}</span> at {fmtDate(settings.updated_at ?? null)}
          </div>
        )}

        {/* What this affects */}
        <div style={{ ...S.card, marginTop: 24 }}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>What free premium unlocks</div>
          </div>
          <div style={{ padding: "16px 20px" }}>
            {[
              ["Professional photo", "Shown on profile page if photo_url is set"],
              ["LinkedIn / YouTube / TikTok links", "Social links shown on profile"],
              ["Direct contact & booking", "Phone, email, WhatsApp shown directly (no platform gate)"],
              ["Priority placement", "Shown higher in search results"],
              ["Featured in sidebar", "Appears in search sidebar spotlight"],
            ].map(([feature, desc], i, arr) => (
              <div key={feature} style={{ display: "flex", gap: 16, padding: "10px 0", borderBottom: i < arr.length - 1 ? "1px solid #253347" : "none" }}>
                <div style={{ color: "#10B981", fontSize: 14, flexShrink: 0 }}>✓</div>
                <div>
                  <div style={{ fontSize: 13, color: "#E8EDF3" }}>{feature}</div>
                  <div style={{ fontSize: 11, color: "#526070", marginTop: 2 }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
