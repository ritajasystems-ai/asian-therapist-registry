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

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: node scripts/soft-delete-clinician.mjs <slug>");
  process.exit(1);
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data: c } = await sb.from("clinicians").select("id, full_name, deleted_at").eq("slug", slug).single();
if (!c) {
  console.error("Not found");
  process.exit(1);
}
if (c.deleted_at) {
  console.log("Already deleted:", c.full_name);
  process.exit(0);
}

const now = new Date().toISOString();
await sb.from("clinicians").update({ deleted_at: now, verification_status: "rejected", accepting_patients: false }).eq("id", c.id);
console.log("Soft-deleted:", c.full_name, c.id);
