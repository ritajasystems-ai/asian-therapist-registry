import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { isTurnstileEnabled, verifyTurnstile } from "@/lib/turnstile";

export async function POST(req: NextRequest) {
  // Rate limit: 5 signups per IP per hour
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const rl = checkRateLimit(`signup:patient:${ip}`, 5);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many signup attempts. Please try again later." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const { name, email, password, turnstileToken, account_type } = body;
  // Clinicians applying through /signup/clinician create their account as a clinician from the start,
  // so an unfinished application never leaves them with a patient account.
  const accountType = account_type === "clinician" ? "clinician" : "patient";

  // Turnstile verification (if enabled via admin toggle)
  if (await isTurnstileEnabled()) {
    if (!turnstileToken) {
      return NextResponse.json({ error: "Bot check required. Please complete the challenge." }, { status: 400 });
    }
    const valid = await verifyTurnstile(turnstileToken, ip);
    if (!valid) {
      return NextResponse.json({ error: "Bot check failed. Please try again." }, { status: 400 });
    }
  }

  if (!name?.trim() || !email?.trim() || !password) {
    return NextResponse.json({ error: "Name, email and password are required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const admin = getAdminSupabase();

  const { data, error } = await admin.auth.admin.createUser({
    email: email.trim(),
    password,
    email_confirm: true,
    user_metadata: { full_name: name.trim(), account_type: accountType },
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, user_id: data.user.id });
}
