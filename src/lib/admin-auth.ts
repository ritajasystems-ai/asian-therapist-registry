import { createClient as createServerClient } from "@/lib/supabase/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com,ritajasystems@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase());

export function getAdminSupabase() {
  return createServiceClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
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
