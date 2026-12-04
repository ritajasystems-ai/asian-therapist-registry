import { createBrowserClient } from '@supabase/ssr'

/** Shared across www + apex so PKCE verifier survives host redirects. */
const cookieOptions = {
  domain: '.asiantherapist.app',
  path: '/',
  sameSite: 'lax' as const,
}

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookieOptions }
  )
}
