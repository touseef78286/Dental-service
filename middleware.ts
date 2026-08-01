import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, COOKIE_NAME } from '@lib/auth/session';

export const runtime = 'nodejs';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Protect /api/admin/* endpoints
  if (pathname.startsWith('/api/admin')) {
    // Allow public login endpoint
    if (pathname === '/api/admin/login') {
      return NextResponse.next();
    }

    const sessionCookie = req.cookies.get(COOKIE_NAME)?.value;
    const session = sessionCookie ? await verifyToken(sessionCookie) : null;

    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized access. Valid session required.' },
        { status: 401 },
      );
    }

    return NextResponse.next();
  }

  // 2. Protect /admin/* page routes
  if (pathname.startsWith('/admin')) {
    const sessionCookie = req.cookies.get(COOKIE_NAME)?.value;
    const session = sessionCookie ? await verifyToken(sessionCookie) : null;

    const isLoginPage = pathname === '/admin/login';

    if (isLoginPage && session) {
      return NextResponse.redirect(new URL('/admin', req.url));
    }

    if (!isLoginPage && !session) {
      const loginUrl = new URL('/admin/login', req.url);
      loginUrl.searchParams.set('from', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
