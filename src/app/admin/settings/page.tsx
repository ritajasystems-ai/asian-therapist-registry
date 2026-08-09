import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import CloudflareToggle from "./CloudflareToggle";

export const revalidate = 0;

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  return local.slice(0, 3) + "***@" + domain;
}

const S = {
  topbar: { background: "#1E2A3A", borderBottom: "1px solid #2E4055", padding: "14px 28px" } as React.CSSProperties,
  content: { flex: 1, overflowY: "auto" as const, padding: "24px 28px" },
  card: { background: "#1E2A3A", border: "1px solid #2E4055", borderRadius: 10, overflow: "hidden" as const, marginBottom: 20 },
  cardHead: { padding: "14px 20px", borderBottom: "1px solid #2E4055" },
  row: { display: "flex", alignItems: "flex-start", gap: 20, padding: "12px 20px", borderBottom: "1px solid #253347" } as React.CSSProperties,
  label: { fontSize: 11, fontWeight: 600, color: "#526070", width: 200, flexShrink: 0, paddingTop: 1 } as React.CSSProperties,
  value: { fontSize: 13, color: "#E8EDF3", fontFamily: "'SF Mono', 'Fira Code', monospace" } as React.CSSProperties,
};

async function getCloudflareEnabled(): Promise<boolean> {
  const admin = getAdminSupabase();
  const { data } = await admin
    .from("platform_settings")
    .select("value")
    .eq("setting_key", "cloudflare_enabled")
    .maybeSingle();
  return data?.value === "true";
}

export default async function SettingsPage() {
  await requireAdmin();
  const cloudflareEnabled = await getCloudflareEnabled();

  const adminEmailsRaw = process.env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com,ritajasystems@gmail.com";
  const adminEmails = adminEmailsRaw.split(",").map((e) => e.trim());
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "(not set)";
  const supabaseUrlMasked = supabaseUrl.replace(/https:\/\/([a-z0-9]{4})[a-z0-9]+\.supabase\.co/, "https://$1******.supabase.co");
  const nodeEnv = process.env.NODE_ENV ?? "development";
  const vercelEnv = process.env.VERCEL_ENV ?? "(local)";
  const vercelRegion = process.env.VERCEL_REGION ?? "(local)";

  return (
    <>
      <div style={S.topbar}>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#E8EDF3" }}>Settings</div>
        <div style={{ fontSize: 12, color: "#526070", marginTop: 2 }}>Read-only configuration overview — edit env vars in Vercel dashboard</div>
      </div>

      <div style={S.content}>
        {/* Cloudflare / Bot Protection */}
        <CloudflareToggle initial={cloudflareEnabled} />

        {/* Admin Access */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Admin Access</div>
            <div style={{ fontSize: 11, color: "#526070", marginTop: 3 }}>Emails in ADMIN_EMAILS env var — set via Vercel → Settings → Environment Variables</div>
          </div>
          {adminEmails.map((email, i) => (
            <div key={i} style={{ ...S.row, borderBottom: i < adminEmails.length - 1 ? "1px solid #253347" : "none" }}>
              <div style={S.label}>Admin {i + 1}</div>
              <div style={S.value}>{maskEmail(email)}</div>
            </div>
          ))}
        </div>

        {/* Supabase */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Supabase Project</div>
          </div>
          <div style={{ ...S.row }}>
            <div style={S.label}>Project URL</div>
            <div style={S.value}>{supabaseUrlMasked}</div>
          </div>
          <div style={{ ...S.row, borderBottom: "none" }}>
            <div style={S.label}>Auth</div>
            <div style={{ fontSize: 13, color: "#8CA0B5" }}>Service Role key used for admin queries — never exposed to client</div>
          </div>
        </div>

        {/* Deployment */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#E8EDF3" }}>Deployment Info</div>
          </div>
          {[
            { label: "Node Env", val: nodeEnv },
            { label: "Vercel Env", val: vercelEnv },
            { label: "Vercel Region", val: vercelRegion },
            { label: "Framework", val: "Next.js 15 (App Router)" },
            { label: "Database", val: "Supabase Postgres (single schema)" },
            { label: "Storage", val: "Supabase Storage (credentials bucket)" },
          ].map(({ label, val }, i, arr) => (
            <div key={label} style={{ ...S.row, borderBottom: i < arr.length - 1 ? "1px solid #253347" : "none" }}>
              <div style={S.label}>{label}</div>
              <div style={S.value}>{val}</div>
            </div>
          ))}
        </div>

        {/* Danger Zone */}
        <div style={{ ...S.card, borderColor: "rgba(244,63,94,0.3)" }}>
          <div style={{ ...S.cardHead, borderColor: "rgba(244,63,94,0.2)", background: "rgba(244,63,94,0.05)" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#F43F5E" }}>⚠ Danger Zone</div>
            <div style={{ fontSize: 11, color: "#8CA0B5", marginTop: 3 }}>Destructive operations — perform in Supabase dashboard, not here</div>
          </div>
          <div style={{ padding: "16px 20px" }}>
            {[
              { action: "Reset a clinician's auth account", where: "Supabase → Authentication → Users → Delete user" },
              { action: "Drop / truncate tables", where: "Supabase → Table Editor or SQL Editor" },
              { action: "Rotate API keys", where: "Supabase → Project Settings → API → Regenerate keys (update Vercel env vars too)" },
              { action: "Disable a Supabase Auth provider", where: "Supabase → Authentication → Providers" },
              { action: "Purge storage bucket", where: "Supabase → Storage → credentials bucket → Select All → Delete" },
            ].map(({ action, where }, i) => (
              <div key={i} style={{ display: "flex", gap: 16, padding: "10px 0", borderBottom: i < 4 ? "1px solid #253347" : "none" }}>
                <div style={{ fontSize: 13, color: "#E8EDF3", flex: 1 }}>{action}</div>
                <div style={{ fontSize: 12, color: "#526070", flex: 1 }}>{where}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
