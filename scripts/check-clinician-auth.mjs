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

const slug = process.argv[2] ?? "ms-sara-avedikian";
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data: c } = await sb.from("clinicians").select("id, slug, email, user_id, photo_url").eq("slug", slug).single();
console.log("clinician", c);

if (c?.email) {
  const { data: users } = await sb.auth.admin.listUsers({ perPage: 1000 });
  const u = users?.users?.find((x) => x.email?.toLowerCase() === c.email.toLowerCase());
  console.log("auth user id", u?.id ?? "NOT FOUND");
  console.log("user_id match", u?.id === c.user_id);
}
