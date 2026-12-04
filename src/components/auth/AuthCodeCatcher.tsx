"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * If Supabase falls back to Site URL with ?code= / ?error= (allow-list miss),
 * forward those params to /login/complete where the session is exchanged.
 */
export default function AuthCodeCatcher() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (pathname === "/login/complete") return;
    const code = searchParams.get("code");
    const error = searchParams.get("error");
    if (!code && !error) return;
    const qs = searchParams.toString();
    router.replace(`/login/complete${qs ? `?${qs}` : ""}`);
  }, [pathname, router, searchParams]);

  return null;
}
