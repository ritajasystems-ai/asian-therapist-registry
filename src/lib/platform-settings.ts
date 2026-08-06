import { getAdminSupabase } from "@/lib/admin-auth";

export interface PlatformSettings {
  free_premium_enabled: boolean;
  free_premium_until: string | null; // ISO timestamp or null = indefinite
  free_premium_label: string | null; // optional display label e.g. "Launch special"
}

const DEFAULTS: PlatformSettings = {
  free_premium_enabled: false,
  free_premium_until: null,
  free_premium_label: null,
};

export async function getPlatformSettings(): Promise<PlatformSettings> {
  try {
    const admin = getAdminSupabase();
    const { data } = await admin
      .from("platform_settings")
      .select("free_premium_enabled, free_premium_until, free_premium_label")
      .eq("id", 1)
      .single();
    if (!data) return DEFAULTS;
    return {
      free_premium_enabled: data.free_premium_enabled ?? false,
      free_premium_until: data.free_premium_until ?? null,
      free_premium_label: data.free_premium_label ?? null,
    };
  } catch {
    return DEFAULTS;
  }
}

// Returns true if free-premium is currently active (enabled + not expired)
export function isFreePremiumActive(settings: PlatformSettings): boolean {
  if (!settings.free_premium_enabled) return false;
  if (!settings.free_premium_until) return true; // indefinite
  return new Date(settings.free_premium_until) > new Date();
}
