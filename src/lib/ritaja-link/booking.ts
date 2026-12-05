// Pure rules for the Ritaja free-booking feature: slug validation, booking URL,
// profile completeness, and when each button/line is shown.

export const ORG_SLUG_RE = /^[a-z0-9-]{1,63}$/;
export const BOOKING_STATES = ["none", "pending", "ready", "hidden", "unlinked"] as const;
export type BookingState = (typeof BOOKING_STATES)[number];

export function isValidOrgSlug(slug: unknown): slug is string {
  return typeof slug === "string" && ORG_SLUG_RE.test(slug);
}

/** Booking URL is always built from the validated slug; a free-text URL is never stored or accepted. */
export function buildBookingUrl(baseUrl: string | null | undefined, slug: unknown): string | null {
  if (!baseUrl || !isValidOrgSlug(slug)) return null;
  return `${baseUrl.replace(/\/+$/, "")}/portal/${slug}/book?ref=asiantherapist`;
}

export type CompletenessInput = {
  bio: string | null | undefined;
  languages: string[] | null | undefined;
  session_fees: unknown;
  fee_amount?: number | string | null;
};

function feePositive(v: unknown): boolean {
  const n = typeof v === "string" ? Number(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n > 0;
}

/** "Complete" for this offer: a bio, at least one language and at least one session fee. */
export function isProfileCompleteForBooking(c: CompletenessInput): boolean {
  if (!c.bio || !c.bio.trim()) return false;
  if (!Array.isArray(c.languages) || !c.languages.some((l) => typeof l === "string" && l.trim())) return false;
  const fees = Array.isArray(c.session_fees) ? c.session_fees : [];
  const hasSessionFee = fees.some((f) => f && typeof f === "object" && feePositive((f as { fee?: unknown }).fee));
  return hasSessionFee || feePositive(c.fee_amount);
}

export type EligibilityInput = CompletenessInput & {
  verification_status: string | null | undefined;
  deleted_at?: string | null;
};

/** Who may see the offer at all (signed-in clinician only). Env must also be configured by the caller. */
export function isEligibleForOffer(c: EligibilityInput): boolean {
  return c.verification_status === "verified" && !c.deleted_at && isProfileCompleteForBooking(c);
}

export type BookingFields = {
  ritaja_org_slug?: string | null;
  booking_state?: string | null;
  booking_show?: boolean | null;
  booking_dismissed_at?: string | null;
  booking_hidden_reason?: string | null;
};

/** The clinician has finished linking (slug stored, not unlinked). */
export function isLinked(b: BookingFields): boolean {
  return isValidOrgSlug(b.ritaja_org_slug) && b.booking_state !== "unlinked" && b.booking_state !== "none";
}

export type PublicVisibilityInput = BookingFields & {
  accepting_patients?: boolean | null;
  verification_status?: string | null;
  deleted_at?: string | null;
};

/** The one rule for showing the public Book button (and the "Books online" badge). */
export function shouldShowBookButton(c: PublicVisibilityInput, envConfigured: boolean): boolean {
  return (
    envConfigured &&
    c.booking_state === "ready" &&
    c.booking_show === true &&
    c.accepting_patients === true &&
    c.verification_status === "verified" &&
    !c.deleted_at &&
    isValidOrgSlug(c.ritaja_org_slug)
  );
}

/** Owner-only grey line on the clinician's own profile. */
export function shouldShowOwnerNudge(
  c: EligibilityInput & BookingFields,
  envConfigured: boolean,
): boolean {
  return envConfigured && isEligibleForOffer(c) && !isLinked(c) && !c.booking_dismissed_at;
}

export function clean(text: unknown, max: number): string | null {
  if (typeof text !== "string") return null;
  const t = text.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
  return t || null;
}
