import { createServerClient } from '@supabase/ssr'
import { cookies, headers } from 'next/headers'

const PROD_COOKIE_DOMAIN = '.asiantherapist.app'

export async function createClient() {
  const cookieStore = await cookies()
  // Shared domain only on asiantherapist.app; elsewhere (localhost, previews) a host-only cookie.
  const host = ((await headers()).get('host') ?? '').split(':')[0].toLowerCase()
  const onProdDomain = host === 'asiantherapist.app' || host.endsWith(PROD_COOKIE_DOMAIN)
  const cookieOptions = {
    ...(onProdDomain ? { domain: PROD_COOKIE_DOMAIN } : {}),
    path: '/',
    sameSite: 'lax' as const,
  }
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions,
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, { ...cookieOptions, ...options })
            )
          } catch {}
        },
      },
    }
  )
}
