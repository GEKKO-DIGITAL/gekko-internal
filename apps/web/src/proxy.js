import { NextResponse } from 'next/server'

/**
 * Next.js 16 Proxy (replaces middleware).
 * Checks auth-token cookie and redirects unauthenticated users to /login.
 * @param {import('next/server').NextRequest} req
 */
export function proxy(req) {
  const token    = req.cookies.get('auth-token')
  const isPublic = req.nextUrl.pathname.startsWith('/login')

  if (!token && !isPublic) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  if (token && isPublic) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
