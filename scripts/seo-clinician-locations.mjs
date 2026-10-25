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
const { data } = await sb
  .from("clinicians")
  .select("slug, full_name, city, country, countries_served, serve_global, subscription_tier, verification_status, languages, specialties, updated_at")
  .eq("verification_status", "verified")
  .order("full_name");

console.table(
  (data ?? []).map((c) => ({
    slug: c.slug,
    city: c.city ?? "(null)",
    country: c.country ?? "(null)",
    serve_global: c.serve_global,
    countries_served: (c.countries_served ?? []).slice(0, 3).join(", "),
    tier: c.subscription_tier,
  })),
);
