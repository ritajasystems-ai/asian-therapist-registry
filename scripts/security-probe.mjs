#!/usr/bin/env node
/**
 * Lightweight active security probes against production.
 * Not a substitute for a professional pen test.
 */
const BASE = process.env.SMOKE_BASE_URL || "https://www.asiantherapist.app";

async function req(method, path, body, headers = {}) {
  const opts = { method, headers: { ...headers }, redirect: "manual" };
  if (body !== undefined) {
    opts.headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  const r = await fetch(BASE + path, opts);
  const text = await r.text();
  return {
    status: r.status,
    len: text.length,
    body: text.slice(0, 220).replace(/\s+/g, " "),
    location: r.headers.get("location"),
    acao: r.headers.get("access-control-allow-origin"),
    csp: r.headers.get("content-security-policy"),
  };
}

const findings = [];

function note(severity, title, detail) {
  findings.push({ severity, title, detail });
  console.log(`[${severity}] ${title} — ${detail}`);
}

const searchPayloads = [
  "test",
  "' OR 1=1--",
  "*) ,license_number,contact_email",
  "nepal' OR '1'='1",
  "1; DROP TABLE clinicians--",
  "<script>alert(1)</script>",
];

const inquiryCases = [
  {
    name: "empty",
    body: {},
    expectStatus: [400],
  },
  {
    name: "sqli-id",
    body: {
      clinician_id: "x' OR 1=1--",
      patient_name: "<script>alert(1)</script>",
      patient_email: "a@b.com",
      patient_phone: "+9779800000000",
      message: "xxxxxxxxxxxxxxxxxxxx",
    },
    expectStatus: [400, 403, 429, 500],
  },
  {
    name: "invalid-fields",
    body: {
      clinician_id: "00000000-0000-0000-0000-000000000001",
      patient_name: "A",
      patient_email: "not-an-email",
      patient_phone: "123",
      message: "short",
    },
    expectStatus: [400],
  },
];

const paths = [
  ["/.env", [404, 403]],
  ["/.git/HEAD", [404, 403]],
  ["/wp-admin", [404, 403]],
  ["/admin", [307, 302, 401, 403]],
  ["/api/admin/settings", [307, 302, 401, 403, 405]],
  ["/api/inquiries", [405]],
];

async function main() {
  console.log(`Target: ${BASE}\n`);

  // Headers
  const home = await req("GET", "/");
  if (!home.csp) note("MEDIUM", "Missing Content-Security-Policy", "Home response has no CSP header");
  else note("INFO", "CSP present", home.csp.slice(0, 120));
  if (home.acao === "*") note("LOW", "CORS Access-Control-Allow-Origin: * on HTML", "Static/HTML responses advertise *");

  // Path exposure
  for (const [path, ok] of paths) {
    const r = await req("GET", path);
    if (!ok.includes(r.status)) {
      note("HIGH", `Unexpected status for ${path}`, `got ${r.status} expected ${ok.join("/")}; loc=${r.location || "-"}`);
    } else {
      note("PASS", `Path ${path}`, `status ${r.status}${r.location ? " -> " + r.location : ""}`);
    }
  }

  // Search injection
  for (const q of searchPayloads) {
    const r = await req("GET", `/api/v1/search?q=${encodeURIComponent(q)}`);
    const leaked =
      /license_number|contact_email|signup_ip|patient_email|service_role|password/i.test(r.body) ||
      (r.status >= 500 && /syntax|postgres|sql/i.test(r.body));
    if (leaked) note("CRITICAL", "Search payload leaked sensitive data/SQL", `q=${q} status=${r.status} body=${r.body}`);
    else if (r.status >= 500) note("HIGH", "Search payload caused 5xx", `q=${q} status=${r.status} body=${r.body}`);
    else note("PASS", `Search payload handled`, `q=${JSON.stringify(q)} status=${r.status}`);
  }

  // Enquiry validation / injection
  for (const c of inquiryCases) {
    const r = await req("POST", "/api/inquiries", c.body);
    if (!c.expectStatus.includes(r.status)) {
      note("HIGH", `Enquiry case ${c.name} unexpected status`, `got ${r.status} body=${r.body}`);
    } else if (/postgres|syntax error|supabase/i.test(r.body)) {
      note("HIGH", `Enquiry case ${c.name} leaked backend error`, r.body);
    } else {
      note("PASS", `Enquiry case ${c.name}`, `status ${r.status}`);
    }
  }

  // CORS on API
  const cors = await req("GET", "/api/v1/search?q=nepal", undefined, { Origin: "https://evil.example" });
  if (cors.acao === "*" || cors.acao === "https://evil.example") {
    note("MEDIUM", "API CORS allows foreign Origin", `acao=${cors.acao}`);
  } else {
    note("PASS", "API CORS does not reflect evil Origin", `acao=${cors.acao || "(none)"}`);
  }

  // Login reflected XSS (basic)
  const xss = await req("GET", '/login?error=%3Cscript%3Ealert(1)%3C/script%3E');
  if (xss.body.includes("<script>alert(1)</script>")) {
    note("HIGH", "Reflected XSS on /login error param", "raw script echoed");
  } else {
    note("PASS", "No raw script reflection on /login", `status ${xss.status}`);
  }

  const summary = findings.reduce((acc, f) => {
    acc[f.severity] = (acc[f.severity] || 0) + 1;
    return acc;
  }, {});
  console.log("\n=== SUMMARY ===");
  console.log(summary);
  const bad = findings.filter((f) => ["CRITICAL", "HIGH"].includes(f.severity));
  process.exit(bad.length ? 2 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
