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
