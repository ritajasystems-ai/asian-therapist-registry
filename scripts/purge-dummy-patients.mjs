/**
 * Remove patient accounts (auth user + cascaded profile/patient rows).
 *
 *   node scripts/purge-dummy-patients.mjs --dry-run
 *   node scripts/purge-dummy-patients.mjs --yes
 *
 * Deletes every profile with account_type=patient except emails passed via --keep=.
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

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const confirmed = args.includes("--yes");
const keepArg = args.find((a) => a.startsWith("--keep="));
const keepEmails = new Set(
  (keepArg ? keepArg.slice("--keep=".length) : "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
);
for (const e of (env.ADMIN_EMAILS ?? "bhattapsychotherapy@gmail.com,ritajasystems@gmail.com").split(",")) {
  const t = e.trim().toLowerCase();
  if (t) keepEmails.add(t);
}

if (!dryRun && !confirmed) {
  console.error("Pass --dry-run to preview or --yes to delete.");
  process.exit(1);
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const { data: patients, error } = await sb
  .from("profiles")
  .select("id, full_name, email, created_at")
  .eq("account_type", "patient")
  .order("created_at", { ascending: false });

if (error) {
  console.error(error.message);
  process.exit(1);
}

const toDelete = (patients ?? []).filter((p) => !keepEmails.has((p.email ?? "").toLowerCase()));

console.log(`Found ${patients?.length ?? 0} patient profile(s); will remove ${toDelete.length}.`);
if (keepEmails.size) console.log("Keeping:", [...keepEmails].join(", "));

for (const p of toDelete) {
  console.log(`  - ${p.full_name || "—"} <${p.email}> (${p.id})`);
}

if (dryRun) {
  console.log("\nDry run — no changes.");
  process.exit(0);
}

let ok = 0;
let fail = 0;
for (const p of toDelete) {
  const { error: delErr } = await sb.auth.admin.deleteUser(p.id);
  if (delErr) {
    console.error("FAIL", p.email, delErr.message);
    fail++;
  } else {
    console.log("Deleted", p.email);
    ok++;
  }
}

console.log(`\nDone. Deleted ${ok}, failed ${fail}.`);
