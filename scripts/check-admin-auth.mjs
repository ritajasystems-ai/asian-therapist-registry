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

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const emails = ["ritajasystems@gmail.com", "bhattapsychotherapy@gmail.com"];

for (const email of emails) {
  const { data: profile } = await sb.from("profiles").select("id, email, account_type").eq("email", email).maybeSingle();
  let authUser = null;
  if (profile?.id) {
    const { data, error } = await sb.auth.admin.getUserById(profile.id);
    authUser = error ? { error: error.message } : { id: data.user?.id, email: data.user?.email };
  }
  console.log(email, { profile: profile ?? null, authUser });
}
