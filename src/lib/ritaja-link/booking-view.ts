import type { SupabaseClient } from "@supabase/supabase-js";
import { getRitajaConfig } from "./config";
import {
  buildBookingUrl, isEligibleForOffer, isLinked, shouldShowBookButton, shouldShowOwnerNudge, type BookingState,
} from "./booking";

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

export type PublicBooking = {
  /** The Book button shows (all rules in shouldShowBookButton hold). */
  showBook: boolean;
  bookingUrl: string | null;
  /** Owner-only grey nudge on the clinician's own profile. */
  ownerNudge: boolean;
};

/**
 * Booking facts for one profile page. Reads the service-role-only booking columns in a
 * separate query so that a missing migration can never break the profile itself.
 */
export async function getPublicBooking(
  sb: SupabaseClient,
  c: {
    id: string;
    bio: string | null;
    languages: string[] | null;
    session_fees: unknown;
    fee_amount: number | null;
    accepting_patients: boolean | null;
    verification_status: string | null;
    deleted_at: string | null;
  },
  isOwnProfile: boolean,
): Promise<PublicBooking> {
  const none: PublicBooking = { showBook: false, bookingUrl: null, ownerNudge: false };
  try {
    const cfg = getRitajaConfig();
    if (!cfg) return none;
    const { data: b, error } = await sb
      .from("clinicians")
      .select("ritaja_org_slug, booking_state, booking_show, booking_dismissed_at")
      .eq("id", c.id)
      .single();
    if (error || !b) return none;
    const showBook = shouldShowBookButton({ ...b, ...c }, true);
    return {
      showBook,
      bookingUrl: showBook ? buildBookingUrl(cfg.baseUrl, b.ritaja_org_slug) : null,
      ownerNudge: isOwnProfile && shouldShowOwnerNudge({ ...b, ...c }, true),
    };
  } catch {
    return none;
  }
}

/**
 * Of these clinician ids, which would show the Book button (for the "Books online" badge).
 * Returns the ids only, never slugs. Never throws.
 */
export async function getBooksOnlineIds(sb: SupabaseClient, ids: string[]): Promise<Set<string>> {
  const out = new Set<string>();
  try {
    if (!getRitajaConfig() || ids.length === 0) return out;
    const { data, error } = await sb
      .from("clinicians")
      .select("id, ritaja_org_slug, booking_state, booking_show, accepting_patients, verification_status, deleted_at")
      .in("id", ids)
      .eq("booking_state", "ready");
    if (error || !data) return out;
    for (const row of data) if (shouldShowBookButton(row, true)) out.add(row.id);
  } catch {
    /* fail closed: no badge */
  }
  return out;
}
