import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase());

export function getAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

export async function requireAdmin() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("sb-hxuyozdrwopyvavtesvz-auth-token")?.value;

  if (!accessToken) redirect("/login?next=/admin");

  let email: string | undefined;
  try {
    const payload = JSON.parse(atob(accessToken.split(".")[1]));
    email = payload.email as string;
  } catch {
    redirect("/login?next=/admin");
  }

  if (!email || !ADMIN_EMAILS.includes(email.toLowerCase())) {
    redirect("/?error=not_admin");
  }

  return email;
}
