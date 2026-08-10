import { createClient as createServerClient } from "@/lib/supabase/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com,ritajasystems@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase());

function makeClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url || !key) return null;
  try {
    return createServiceClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
  } catch {
    return null;
  }
}

export function getAdminSupabase() {
  const client = makeClient();
  if (!client) throw new Error("Supabase env vars not configured");
  return client;
}

/** Returns null instead of throwing — safe to call in static page generation */
export function tryGetAdminSupabase() {
  return makeClient();
}

export async function requireAdmin() {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user?.email) redirect("/admin-login");

  if (!ADMIN_EMAILS.includes(user.email.toLowerCase())) {
    redirect("/?error=not_admin");
  }

  return user.email;
}
