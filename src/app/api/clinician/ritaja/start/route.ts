import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { getSignupSessionUser } from "@/lib/signup-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getRitajaConfig } from "@/lib/ritaja-link/config";
import { isEligibleForOffer, isLinked } from "@/lib/ritaja-link/booking";
import { generateCode } from "@/lib/ritaja-link/codes";
import { issueCode } from "@/lib/ritaja-link/store";
import { isSameOrigin } from "@/lib/ritaja-link/same-origin";

export const dynamic = "force-dynamic";

/**
 * Clinician clicks "Set it up" / "Continue setup". Issues a one-time code (hash stored,
 * 30 min) and returns the Ritaja signup URL. The code is never logged.
 */
export async function POST(req: NextRequest) {
  const cfg = getRitajaConfig();
  if (!cfg) return NextResponse.json({ error: "not_available" }, { status: 503 });
  if (!isSameOrigin(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const user = await getSignupSessionUser(req);
  if (!user?.id) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const limit = checkRateLimit(`ritaja-start:${user.id}`, 6, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const sb = getAdminSupabase();
  const { data: c } = await sb
    .from("clinicians")
    .select("id, user_id, verification_status, deleted_at, bio, languages, session_fees, fee_amount, ritaja_org_slug, booking_state")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!c || c.user_id !== user.id) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  if (!isEligibleForOffer(c)) return NextResponse.json({ error: "not_eligible" }, { status: 403 });
  if (isLinked(c)) return NextResponse.json({ error: "already_linked" }, { status: 409 });

  const code = generateCode();
  if (!(await issueCode(c.id, code))) {
    return NextResponse.json({ error: "Could not start setup. Please try again." }, { status: 500 });
  }
  await sb.from("clinicians").update({ booking_state: "pending" }).eq("id", c.id);

  return NextResponse.json({ url: `${cfg.baseUrl}/signup/asiantherapist?code=${encodeURIComponent(code)}` });
}
