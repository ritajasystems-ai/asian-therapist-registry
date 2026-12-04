import { NextResponse, type NextRequest } from "next/server";

/** Keep auth PKCE cookies on one host: always use www (matches SITE_URL / metadataBase). */
export function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase();
  if (host === "asiantherapist.app") {
    const url = request.nextUrl.clone();
    url.protocol = "https:";
    url.host = "www.asiantherapist.app";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|.*\\..*).*)"],
};
