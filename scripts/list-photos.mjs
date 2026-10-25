import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
const envPath = join(root, ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data } = await sb
  .from("clinicians")
  .select("slug, full_name, photo_url, verification_status")
  .eq("verification_status", "verified")
  .order("full_name");

for (const c of data ?? []) {
  const url = c.photo_url ?? "(null)";
  let head = "";
  if (c.photo_url?.startsWith("http")) {
    try {
      const r = await fetch(c.photo_url, { method: "HEAD" });
      head = `${r.status} ${r.headers.get("content-type") ?? ""}`;
    } catch (e) {
      head = `err ${e.message}`;
    }
  }
  console.log(`${c.slug}\t${url.slice(0, 80)}\t${head}`);
}
