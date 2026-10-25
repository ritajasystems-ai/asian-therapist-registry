/**
 * Recreate a Supabase auth user for an ADMIN_EMAILS address (e.g. after accidental patient purge).
 * Usage: node scripts/restore-admin-user.mjs <email> <password>
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const i = t.indexOf("=");
  if (i < 0) continue;
  env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
}

const email = (process.argv[2] ?? "").trim().toLowerCase();
const password = process.argv[3] ?? env.RESTORE_ADMIN_PASSWORD;
if (!email || !password) {
  console.error("Usage: node scripts/restore-admin-user.mjs <email> <password>");
  console.error("  or set RESTORE_ADMIN_PASSWORD in the environment.");
  process.exit(1);
}

const allowed = (env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com,ritajasystems@gmail.com")
  .split(",")
  .map((e) => e.trim().toLowerCase());
if (!allowed.includes(email)) {
  console.error("Email is not in ADMIN_EMAILS:", allowed.join(", "));
  process.exit(1);
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const { data: existing } = await sb.from("profiles").select("id").eq("email", email).maybeSingle();
if (existing?.id) {
  console.error("Profile already exists for", email, "- use password reset or pick another email.");
  process.exit(1);
}

const { data, error } = await sb.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: {
    full_name: "Admin",
    account_type: "patient",
  },
});

if (error) {
  console.error("createUser failed:", error.message);
  process.exit(1);
}

console.log("OK — auth user recreated for", email, "id", data.user?.id);
console.log("You can sign in at /admin-login (admin allowlist applies after Supabase login).");
