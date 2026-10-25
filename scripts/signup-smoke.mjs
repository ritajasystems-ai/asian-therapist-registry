/**
 * Signup smoke test — pages, API validation, optional live patient + clinician signup.
 *
 *   npm run signup:smoke
 *   npm run signup:smoke:live
 *
 * Env (optional, for live + cleanup): reads .env.local for Supabase keys.
 *   SMOKE_BASE_URL — default https://www.asiantherapist.app
 */

import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = (process.env.SMOKE_BASE_URL || "https://www.asiantherapist.app").replace(/\/$/, "");
const LIVE = process.argv.includes("--live");

function loadEnvLocal() {
  const path = join(root, ".env.local");
  if (!existsSync(path)) return {};
  const out = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    const key = t.slice(0, i).trim();
    let val = t.slice(i + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

const env = { ...loadEnvLocal(), ...process.env };

const results = [];
let failed = 0;

function pass(name, detail = "") {
  results.push({ ok: true, name, detail });
  console.log(`  ✓ ${name}${detail ? ` — ${detail}` : ""}`);
}

function fail(name, detail = "") {
  failed += 1;
  results.push({ ok: false, name, detail });
  console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
}

async function getStatus(path) {
  const res = await fetch(`${BASE}${path}`, { redirect: "follow" });
  return res.status;
}

async function postJson(path, body, headers = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { _raw: text.slice(0, 200) };
  }
  return { status: res.status, json };
}

const CLINICIAN_SMOKE_BODY = {
  title: "Dr.",
  first_name: "Smoke",
  last_name: "Clinician",
  clinician_type: "psychologist",
  degree: "PhD",
  languages: ["English"],
  fee_currency: "USD",
  fee_amount: 100,
  bio: "Automated signup smoke test profile — safe to delete.",
  specialties: ["Anxiety & stress"],
  countries_served: ["Nepal"],
  serve_global: false,
  session_formats: ["online"],
  therapy_types: ["CBT"],
  plan: "free",
};

console.log(`\nAsianTherapist signup smoke — ${BASE}${LIVE ? " (--live)" : ""}\n`);

// ── Static routes ──
for (const path of ["/signup", "/signup/clinician", "/login"]) {
  try {
    const status = await getStatus(path);
    if (status === 200) pass(`GET ${path}`, String(status));
    else fail(`GET ${path}`, `HTTP ${status}`);
  } catch (e) {
    fail(`GET ${path}`, e.message);
  }
}

// ── Turnstile config ──
let turnstileEnabled = false;
try {
  const res = await fetch(`${BASE}/api/signup/turnstile-status`);
  if (res.status === 404) {
    pass("GET /api/signup/turnstile-status", "404 (assumed OFF until latest deploy)");
    turnstileEnabled = false;
  } else if (!res.ok) {
    fail("GET /api/signup/turnstile-status", `HTTP ${res.status}`);
  } else {
    const data = await res.json();
    turnstileEnabled = data.enabled === true;
    pass("GET /api/signup/turnstile-status", turnstileEnabled ? "Turnstile ON" : "Turnstile OFF");
  }
} catch (e) {
  fail("GET /api/signup/turnstile-status", e.message);
}

// ── Patient API validation ──
try {
  const { status, json } = await postJson("/api/signup/patient", {
    name: "",
    email: "",
    password: "",
  });
  if (status === 400 && json?.error?.includes("required")) {
    pass("POST /api/signup/patient (empty)", "400 validation");
  } else {
    fail("POST /api/signup/patient (empty)", `HTTP ${status} ${JSON.stringify(json)}`);
  }
} catch (e) {
  fail("POST /api/signup/patient (empty)", e.message);
}

// ── Clinician API requires auth (does not consume authenticated rate limit) ──
if (!LIVE) {
  try {
    const { status, json } = await postJson("/api/signup/clinician", { first_name: "Test" });
    if (status === 401 && (json?.error === "Not authenticated" || json?.error?.includes("authenticated"))) {
      pass("POST /api/signup/clinician (no session)", "401 as expected");
    } else {
      fail("POST /api/signup/clinician (no session)", `HTTP ${status} ${JSON.stringify(json)}`);
    }
  } catch (e) {
    fail("POST /api/signup/clinician (no session)", e.message);
  }
}

// ── Live signup (patient + clinician) ──
if (LIVE) {
  if (turnstileEnabled) {
    fail("Live signup", "Skipped — Turnstile enabled; disable in admin or complete CAPTCHA manually");
  } else {
    const email = `signup-smoke-${Date.now()}@asiantherapist-smoke.invalid`;
    const password = `SmokeTest_${Date.now()}_9x`;
    const name = "Signup Smoke Test";
    const url = env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

    let userId = null;

    try {
      const { status, json } = await postJson("/api/signup/patient", { name, email, password });
      if (status !== 200 || !json?.ok || !json?.user_id) {
        fail("Live POST /api/signup/patient", `HTTP ${status} ${JSON.stringify(json)}`);
      } else {
        userId = json.user_id;
        pass("Live POST /api/signup/patient", `user_id ${userId.slice(0, 8)}…`);
      }

      if (userId && url && anon) {
        const sb = createClient(url, anon);
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) fail("Live sign-in check", error.message);
        else if (data.session?.access_token) {
          pass("Live sign-in check", "session OK");

          const { status: cStatus, json: cJson } = await postJson(
            "/api/signup/clinician",
            CLINICIAN_SMOKE_BODY,
            { Authorization: `Bearer ${data.session.access_token}` },
          );
          if (cStatus === 200 && cJson?.ok && cJson?.slug) {
            pass("Live POST /api/signup/clinician", `slug ${cJson.slug}`);
          } else {
            fail("Live POST /api/signup/clinician", `HTTP ${cStatus} ${JSON.stringify(cJson)}`);
          }
        } else fail("Live sign-in check", "no session");
      } else if (userId) {
        fail("Live sign-in check", "Missing NEXT_PUBLIC_SUPABASE_* in .env.local");
      }

      if (userId && serviceKey && url) {
        const admin = createClient(url, serviceKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        const { error: delErr } = await admin.auth.admin.deleteUser(userId);
        if (delErr) fail("Cleanup test user + clinician", delErr.message);
        else pass("Cleanup test user + clinician", "deleted via service role");
      } else if (userId) {
        console.log("  ⚠ No SUPABASE_SERVICE_ROLE_KEY — test user left in auth:", email);
      }
    } catch (e) {
      fail("Live signup flow", e.message);
    }
  }
} else {
  console.log("\n  (Skip live signup — run: npm run signup:smoke:live)\n");
}

console.log(`\n${failed === 0 ? "PASS" : "FAIL"} — ${results.filter((r) => r.ok).length}/${results.length} checks OK\n`);
process.exit(failed === 0 ? 0 : 1);
