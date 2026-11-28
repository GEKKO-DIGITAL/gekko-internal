import { NextResponse } from 'next/server'

export function middleware(req) {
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
