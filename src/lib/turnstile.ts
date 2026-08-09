import { getAdminSupabase } from "./admin-auth";

const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  const secret = process.env.CLOUDFLARE_TURNSTILE_SECRET;
  if (!secret) return true; // no secret configured → skip verification

  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.append("remoteip", ip);

  try {
    const res = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      body,
    });
    const data = (await res.json()) as { success: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/** Check if Cloudflare Turnstile is enabled via the admin DB toggle. */
export async function isTurnstileEnabled(): Promise<boolean> {
  if (!process.env.CLOUDFLARE_TURNSTILE_SECRET || !process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY) {
    return false; // env vars not configured → always skip
  }
  try {
    const admin = getAdminSupabase();
    const { data } = await admin
      .from("platform_settings")
      .select("value")
      .eq("setting_key", "cloudflare_enabled")
      .maybeSingle();
    return data?.value === "true";
  } catch {
    return false;
  }
}
