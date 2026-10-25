import { NextResponse } from "next/server";
import { isTurnstileEnabled } from "@/lib/turnstile";

/** Public read — whether signup forms must complete Turnstile (admin toggle + env). */
export async function GET() {
  const enabled = await isTurnstileEnabled();
  const siteKey = enabled ? process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY ?? null : null;
  return NextResponse.json({ enabled, siteKey });
}
