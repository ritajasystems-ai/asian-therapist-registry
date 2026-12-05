export interface InquiryStats {
  received: number;
  responded: number;
  notResponded: number;
  responseRate: number | null;
  medianResponseHours: number | null;
}

export function formatResponseTime(hours: number): string {
  if (hours < 1) return "under an hour";
  if (hours < 24) return `~${Math.round(hours)} hour${Math.round(hours) === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `~${days} day${days === 1 ? "" : "s"}`;
}

/**
 * Public search/profile only: show response-time badges when they help trust
 * (fast replies). Slow medians (days/weeks) discourage patients and clinicians —
 * keep those for admin/dashboard only.
 */
export const PUBLIC_RESPONSE_TIME_MAX_HOURS = 48;

export function shouldShowPublicResponseTime(hours: number | null | undefined): boolean {
  return typeof hours === "number" && Number.isFinite(hours) && hours >= 0 && hours < PUBLIC_RESPONSE_TIME_MAX_HOURS;
}
