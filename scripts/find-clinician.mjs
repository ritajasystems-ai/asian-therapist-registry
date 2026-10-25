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

const q = process.argv[2] ?? "usha";
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data, error } = await sb
  .from("clinicians")
  .select("id, slug, full_name, email, user_id, photo_url, verification_status, created_at")
  .or(`full_name.ilike.%${q}%,email.ilike.%${q}%`)
  .order("created_at", { ascending: false })
  .limit(10);
console.log(JSON.stringify({ error, data }, null, 2));
