// Called daily at 9am by Vercel cron (see vercel.json)
// Sends a 7-day-before-expiry reminder, and downgrades clinicians whose
// promo period has lapsed back to the free tier with a notice email.

import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { sendPromoExpiryReminder, sendPromoExpiredNotice } from "@/lib/email";

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getAdminSupabase();
  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  // 1. Reminder: promo expires within 7 days, reminder not yet sent
  const { data: reminding, error: remindErr } = await sb
    .from("clinicians")
    .select("id, full_name, email, promo_granted_until")
    .not("promo_granted_until", "is", null)
    .is("promo_reminder_sent_at", null)
    .lte("promo_granted_until", in7Days.toISOString())
    .gt("promo_granted_until", now.toISOString());

  if (remindErr) {
    console.error("promo-expiry: error fetching reminder candidates", remindErr);
    return NextResponse.json({ error: remindErr.message }, { status: 500 });
  }

  let reminded = 0;
  for (const c of reminding ?? []) {
    if (!c.email) continue;
    try {
      await sendPromoExpiryReminder({
        clinicianName: c.full_name ?? "there",
        clinicianEmail: c.email,
        expiresAt: c.promo_granted_until,
      });
      await sb.from("clinicians").update({ promo_reminder_sent_at: now.toISOString() }).eq("id", c.id);
      reminded++;
    } catch (emailErr) {
      console.error("promo-expiry: reminder email failed for clinician", c.id, emailErr);
    }
  }

  // 2. Downgrade: promo period has lapsed and clinician is still on a paid tier.
  // Note: there's no billing/payment system in this codebase yet — tier changes are
  // admin-set manually (see /api/admin/billing-update). If a promo clinician is moved
  // to a real paid plan during the promo window, an admin must also clear
  // promo_code_used/promo_granted_until on their row, or this job will incorrectly
  // downgrade them when the promo period lapses.
  const { data: expired, error: expiredErr } = await sb
    .from("clinicians")
    .select("id, full_name, email, promo_granted_until, subscription_tier")
    .not("promo_granted_until", "is", null)
    .not("promo_code_used", "is", null)
    .lte("promo_granted_until", now.toISOString())
    .in("subscription_tier", ["professional", "featured"]);

  if (expiredErr) {
    console.error("promo-expiry: error fetching expired promos", expiredErr);
    return NextResponse.json({ error: expiredErr.message }, { status: 500 });
  }

  let downgraded = 0;
  for (const c of expired ?? []) {
    const { error: updateErr } = await sb
      .from("clinicians")
      .update({ subscription_tier: "free", promo_granted_until: null, promo_code_used: null })
      .eq("id", c.id);

    if (updateErr) {
      console.error("promo-expiry: failed to downgrade clinician", c.id, updateErr);
      continue;
    }

    if (c.email) {
      try {
        await sendPromoExpiredNotice({ clinicianName: c.full_name ?? "there", clinicianEmail: c.email });
      } catch (emailErr) {
        console.error("promo-expiry: expired-notice email failed for clinician", c.id, emailErr);
      }
    }
    downgraded++;
  }

  return NextResponse.json({ reminded, downgraded });
}
