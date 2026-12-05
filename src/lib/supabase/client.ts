import { createBrowserClient } from '@supabase/ssr'

/** Shared across www + apex so PKCE verifier survives host redirects. */
const PROD_COOKIE_DOMAIN = '.asiantherapist.app'

/** Use the shared domain only on asiantherapist.app; elsewhere (localhost, previews) a host-only cookie. */
function cookieOptions() {
  const host = typeof window === 'undefined' ? '' : window.location.hostname
  const onProdDomain = host === 'asiantherapist.app' || host.endsWith(PROD_COOKIE_DOMAIN)
  return {
    ...(onProdDomain ? { domain: PROD_COOKIE_DOMAIN } : {}),
    path: '/',
    sameSite: 'lax' as const,
  }
}

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookieOptions: cookieOptions() }
  )
}
