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
const { data: top, error } = await sb.storage.from("clinician-photos").list("", { limit: 100 });
console.log("top folders", error ?? top?.map((f) => f.name));

for (const folder of top ?? []) {
  if (folder.id) continue;
  const { data: files } = await sb.storage.from("clinician-photos").list(folder.name);
  console.log(folder.name, files?.map((f) => f.name) ?? []);
}
