/** One-off: resend verified welcome email by slug */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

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
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data: c } = await sb.from("clinicians").select("full_name, email, slug").eq("slug", slug).single();
if (!c?.email) {
  console.error("No clinician/email");
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: Number(env.SMTP_PORT || 587),
  secure: env.SMTP_SECURE === "true",
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

await transporter.sendMail({
  from: env.SMTP_FROM || "AsianTherapist <hello@asiantherapist.app>",
  to: c.email,
  subject: "Your AsianTherapist profile is now verified ✓",
  html: `<p>Hi ${c.full_name ?? "there"},</p>
<p>Great news — your credentials have been verified and your profile is now <strong>live</strong> on AsianTherapist. Patients can find and contact you.</p>
<p><a href="https://www.asiantherapist.app/therapists/${c.slug}">View your public profile</a></p>
<p><a href="https://www.asiantherapist.app/dashboard/clinician">Open your dashboard</a></p>
<p>— The AsianTherapist Team</p>`,
});
console.log("Sent to", c.email);
