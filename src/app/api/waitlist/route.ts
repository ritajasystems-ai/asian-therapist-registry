import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  let body: Record<string, string> = {};

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    body = await req.json().catch(() => ({}));
  } else if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await req.formData().catch(() => new FormData());
    for (const [k, v] of formData.entries()) body[k] = String(v);
  }

  const { email, name, country, country_slug, city, city_slug } = body;
  if (!email) return NextResponse.json({ error: "Email required" }, { status: 400 });

  const sb = getAdminSupabase();
  await sb.from("waitlist").insert({
    email: email.trim(),
    name: name?.trim() ?? null,
    country: country ?? null,
    country_slug: country_slug ?? null,
    city: city ?? null,
    city_slug: city_slug ?? null,
  }).then(() => null);

  // For form POST (non-JSON), redirect back with success
  if (!contentType.includes("application/json")) {
    const referer = req.headers.get("referer") ?? "/";
    return NextResponse.redirect(new URL("/?waitlist=1", req.url), { status: 303 });
  }

  return NextResponse.json({ ok: true });
}
