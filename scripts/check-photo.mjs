import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

function isDirectProfilePhotoUrl(url) {
  if (!url?.trim() || !/^https?:\/\//i.test(url.trim())) return false;
  const u = url.trim();
  if (u.includes("/storage/v1/object/public/clinician-photos/")) return true;
  try {
    return /\.(jpe?g|png|webp|gif)$/i.test(new URL(u).pathname);
  } catch {
    return false;
  }
}

const slug = process.argv[2] || "ms-sara-avedikian";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = join(root, ".env.local");
const env = {};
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
const { data, error } = await sb.from("clinicians").select("photo_url,user_id,full_name").eq("slug", slug).single();
console.log(JSON.stringify({ error, data }, null, 2));
if (data?.photo_url) {
  console.log("direct_image_url:", isDirectProfilePhotoUrl(data.photo_url));
  const res = await fetch(data.photo_url, { method: "HEAD" });
  console.log("HEAD photo_url:", res.status, res.headers.get("content-type"));
}

if (process.argv.includes("--clear-invalid") && data?.photo_url && !isDirectProfilePhotoUrl(data.photo_url)) {
  const { error: upErr } = await sb.from("clinicians").update({ photo_url: null }).eq("slug", slug);
  console.log("cleared invalid photo_url:", upErr ?? "ok");
}
