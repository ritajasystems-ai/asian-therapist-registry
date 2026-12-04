"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/**
 * Second step of admin sign-in. Reached from requireAdmin() in src/lib/admin-auth.ts
 * when the session is not verified with a second factor (aal2).
 * First visit: scan a QR code with an authenticator app and enter the 6-digit code.
 * Later visits: enter the current code. Uses Supabase Auth TOTP factors only.
 */
function safeAdminNext(raw: string | null): string {
  if (!raw) return "/admin";
  // Only same-origin admin paths — blocks open redirects after MFA.
  if (!raw.startsWith("/admin") || raw.startsWith("//") || raw.includes("://")) return "/admin";
  return raw;
}

function MfaForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeAdminNext(searchParams.get("next"));

  const [mode, setMode] = useState<"loading" | "enroll" | "verify">("loading");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: session } = await sb.auth.getSession();
      if (!session.session) {
        router.replace("/admin-login");
        return;
      }

      const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal?.currentLevel === "aal2") {
        router.replace(next);
        return;
      }

      const { data: list, error: listErr } = await sb.auth.mfa.listFactors();
      if (listErr) {
        setError("Could not load your security settings. Try signing in again.");
        return;
      }

      const verified = list?.totp.find((f) => f.status === "verified");
      if (verified) {
        setFactorId(verified.id);
        setMode("verify");
        return;
      }

      // No finished authenticator yet: remove unfinished ones, then start a new one.
      for (const f of list?.totp ?? []) {
        await sb.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data, error: enrollErr } = await sb.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "AsianTherapist admin",
      });
      if (enrollErr || !data) {
        setError(enrollErr?.message ?? "Could not start two-factor setup.");
        return;
      }
      setFactorId(data.id);
      setQrCode(data.totp.qr_code);
      setSecret(data.totp.secret);
      setMode("enroll");
    })();
  }, [next, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setError("");
    setBusy(true);
    const sb = createClient();
    const { data: challenge, error: chErr } = await sb.auth.mfa.challenge({ factorId });
    if (chErr || !challenge) {
      setError(chErr?.message ?? "Could not start the check. Try again.");
      setBusy(false);
      return;
    }
    const { error: vErr } = await sb.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: code.replace(/\s/g, ""),
    });
    if (vErr) {
      setError("That code did not work. Check the code in your app and try again.");
      setCode("");
      setBusy(false);
      return;
    }
    router.refresh();
    router.replace(next);
  }

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/admin-login");
  }

  const inputStyle = {
    width: "100%",
    background: "#0F1623",
    border: "1px solid #2E4055",
    borderRadius: 8,
    padding: "10px 14px",
    fontSize: 16,
    letterSpacing: "0.3em",
    color: "#E8EDF3",
    outline: "none",
    boxSizing: "border-box" as const,
    textAlign: "center" as const,
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0F1623", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#2E8B9A" }}>AsianTherapist</div>
          <div style={{ fontSize: 11, color: "#526070", marginTop: 2, letterSpacing: "0.06em" }}>ADMIN PORTAL</div>
        </div>

        <div style={{ background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 12, padding: "32px 28px" }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: "#E8EDF3", margin: "0 0 4px" }}>
            {mode === "enroll" ? "Set up two-step sign-in" : "Two-step verification"}
          </h2>
          <p style={{ fontSize: 12, color: "#526070", margin: "0 0 20px" }}>
            {mode === "enroll"
              ? "Scan this code with an authenticator app, then enter the 6-digit code it shows."
              : "Enter the 6-digit code from your authenticator app."}
          </p>

          {error && (
            <div style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: "#F43F5E" }}>
              {error}
            </div>
          )}

          {mode === "loading" && <p style={{ fontSize: 13, color: "#8CA0B5" }}>Checking…</p>}

          {mode === "enroll" && qrCode && (
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              {/* Supabase returns the QR code as an SVG data URI */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrCode} alt="Scan with your authenticator app" width={200} height={200} style={{ background: "#fff", borderRadius: 8, padding: 8 }} />
              {secret && (
                <p style={{ fontSize: 11, color: "#8CA0B5", marginTop: 12, wordBreak: "break-all" }}>
                  Can&apos;t scan? Enter this key manually: <span style={{ fontFamily: "ui-monospace, monospace", color: "#E8EDF3" }}>{secret}</span>
                </p>
              )}
            </div>
          )}

          {(mode === "enroll" || mode === "verify") && (
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <input
                inputMode="numeric" autoComplete="one-time-code" required
                placeholder="000000" maxLength={8}
                value={code} onChange={(e) => setCode(e.target.value)}
                style={inputStyle}
              />
              <button
                type="submit" disabled={busy || code.replace(/\s/g, "").length < 6}
                style={{ width: "100%", padding: "11px", borderRadius: 8, background: busy ? "#1a3a42" : "#2E8B9A", border: "none", color: busy ? "#526070" : "#fff", fontWeight: 600, fontSize: 13, cursor: busy ? "not-allowed" : "pointer" }}
              >
                {busy ? "Checking…" : mode === "enroll" ? "Finish set-up" : "Verify"}
              </button>
            </form>
          )}
        </div>

        <p style={{ textAlign: "center", fontSize: 11, color: "#2E4055", marginTop: 20 }}>
          <button type="button" onClick={signOut} style={{ background: "none", border: "none", color: "#2E8B9A", cursor: "pointer", fontSize: 11 }}>
            Sign out
          </button>
        </p>
      </div>
    </div>
  );
}

export default function AdminMfaPage() {
  return (
    <Suspense>
      <MfaForm />
    </Suspense>
  );
}
