"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

export default function AccountHeader({ name }: { name: string }) {
  const router = useRouter();

  async function handleSignOut() {
    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    await sb.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const initial = (name || "?").trim().charAt(0).toUpperCase();

  return (
    <header style={{ background: "#3D2E22" }} className="sticky top-0 z-50">
      <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0 no-underline">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-base" style={{ background: "var(--saffron)" }}>
            🌏
          </div>
          <span className="text-white font-serif text-base leading-none hidden sm:inline">AsianTherapist</span>
        </Link>

        <span
          className="text-xs px-2.5 py-1 rounded-full font-medium uppercase tracking-wide"
          style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.75)" }}
        >
          My account
        </span>

        <div className="ml-auto flex items-center gap-3">
          <Link href="/" className="text-sm text-white/70 hover:text-white transition-colors no-underline hidden sm:inline">
            ← Back to site
          </Link>
          {name && (
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0"
                style={{ background: "var(--saffron)", color: "#fff" }}
              >
                {initial}
              </div>
              <span className="text-sm text-white hidden md:inline">{name}</span>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="text-sm px-3 py-1.5 rounded-lg border text-white/80 hover:bg-white/10 transition-colors"
            style={{ borderColor: "rgba(255,255,255,0.25)" }}
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
