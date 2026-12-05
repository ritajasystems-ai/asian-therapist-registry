import type { SupabaseClient } from "@supabase/supabase-js";
import { getRitajaConfig } from "./config";
import { isEligibleForOffer, isLinked, type BookingState } from "./booking";

/** What the clinician's own edit-profile page needs. Contains no slug, code or secret. */
export type BookingView = {
  /** Feature is on (env present, clinician eligible). When false the UI shows nothing new. */
  available: boolean;
  linked: boolean;
  state: BookingState;
  show: boolean;
  dismissed: boolean;
  hiddenReason: string | null;
  calendarUrl: string | null;
};

const OFF: BookingView = {
  available: false, linked: false, state: "none", show: true, dismissed: false, hiddenReason: null, calendarUrl: null,
};

/** Never throws: if the migration is not applied yet the offer simply stays off. */
export async function getBookingView(sb: SupabaseClient, email: string): Promise<BookingView> {
  try {
    const cfg = getRitajaConfig();
    if (!cfg) return OFF;
    const { data: c, error } = await sb
      .from("clinicians")
      .select(
        "verification_status, deleted_at, bio, languages, session_fees, fee_amount, ritaja_org_slug, booking_state, booking_show, booking_dismissed_at, booking_hidden_reason",
      )
      .eq("email", email)
      .single();
    if (error || !c || !isEligibleForOffer(c)) return OFF;
    const linked = isLinked(c);
    return {
      available: true,
      linked,
      state: (c.booking_state ?? "none") as BookingState,
      show: c.booking_show !== false,
      dismissed: !!c.booking_dismissed_at,
      hiddenReason: c.booking_hidden_reason ?? null,
      calendarUrl: linked ? cfg.baseUrl : null,
    };
  } catch {
    return OFF;
  }
}
