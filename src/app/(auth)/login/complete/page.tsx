"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthBrandPanel from "@/components/auth/AuthBrandPanel";

/**
 * Landing page for the emailed sign-in link (signInWithOtp emailRedirectTo).
 * Handles both flows Supabase may return:
 *  - PKCE: ?code=... → exchangeCodeForSession in this browser (the verifier cookie lives here).
 *  - Implicit: #access_token=... → the browser client picks the session up from the URL hash.
 * Then checks the account type and sends the person to the right dashboard.
 */
function CompleteInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState("Signing you in…");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");
    const errorDesc = searchParams.get("error_description");

    let storedAs: string | null = searchParams.get("as");
    let storedNext = searchParams.get("next") ?? "";
    try {
      const raw = sessionStorage.getItem("at_login_complete");
      if (raw) {
        const parsed = JSON.parse(raw) as { as?: string; next?: string };
        if (!storedAs && parsed.as) storedAs = parsed.as;
        if (!storedNext && parsed.next) storedNext = parsed.next;
        sessionStorage.removeItem("at_login_complete");
      }
    } catch {
      /* ignore */
    }

    async function run() {
      if (errorParam) {
        if (!cancelled) {
          setFailed(true);
          setMessage(
            errorDesc?.replace(/\+/g, " ") ||
              "That sign-in link has already been used or has expired."
          );
        }
        return;
      }

      const supabase = createClient();

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          if (!cancelled) { setFailed(true); setMessage("That sign-in link has already been used or has expired."); }
          return;
        }
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        if (!cancelled) { setFailed(true); setMessage("We could not sign you in. Request a new link."); }
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("account_type")
        .eq("id", session.user.id)
        .single();

      const accountType = profile?.account_type ?? "patient";
      if (storedAs === "clinician" && accountType !== "clinician") {
        await supabase.auth.signOut();
        if (!cancelled) { setFailed(true); setMessage("This email does not have a clinician account. Log in as a patient instead."); }
        return;
      }

      if (cancelled) return;
      const destination = storedNext.startsWith("/") && !storedNext.startsWith("//")
        ? storedNext
        : accountType === "clinician" ? "/dashboard/clinician" : "/dashboard/patient";
      router.replace(destination);
    }

    run();
    return () => { cancelled = true; };
  }, [router, searchParams]);

  return (
    <div className="min-h-screen flex flex-col md:grid md:grid-cols-2">
      <AuthBrandPanel />
      <div className="flex flex-1 flex-col justify-center px-6 py-10 sm:px-10 md:px-16 md:py-12" style={{ background: "var(--surface)" }}>
        <h3 className="font-serif text-xl font-normal mb-4" style={{ color: "var(--text-primary)" }}>
          {failed ? "Sign-in did not complete" : "Signing you in"}
        </h3>
        <p className="text-sm mb-6" style={{ color: failed ? "#F43F5E" : "var(--text-muted)" }}>{message}</p>
        {failed && (
          <div className="flex flex-col gap-2 text-sm">
            <Link href="/login" className="no-underline font-medium" style={{ color: "var(--link)" }}>Clinician log in</Link>
            <Link href="/login/patient" className="no-underline font-medium" style={{ color: "var(--link)" }}>Patient log in</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginCompletePage() {
  return (
    <Suspense>
      <CompleteInner />
    </Suspense>
  );
}
