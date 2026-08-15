import AccountHeader from "@/components/layout/AccountHeader";
import { createClient } from "@/lib/supabase/server";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let displayName = "";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();
    displayName = profile?.full_name ?? "";
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--ground)" }}>
      <AccountHeader name={displayName} />
      <main>{children}</main>
    </div>
  );
}
