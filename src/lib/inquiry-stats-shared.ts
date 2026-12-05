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
 * Public search/profile: never show response-time badges.
 * Even "fast" medians (e.g. ~7 hours) can discourage inquiries; keep stats
 * for clinician dashboard and admin only.
 */
export function shouldShowPublicResponseTime(_hours: number | null | undefined): boolean {
  return false;
}
