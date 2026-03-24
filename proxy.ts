import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/icons') ||
    pathname === '/manifest.json' ||
    pathname === '/sw.js' ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|webmanifest)$/)
  ) {
    return NextResponse.next();
  }

  const token = process.env.NEXT_PUBLIC_ACCESS_TOKEN;
  const cookieToken = request.cookies.get('access_token')?.value;

  if (!token || cookieToken !== token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
