import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function withSecurityHeaders(response: NextResponse) {
  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  return response;
}

function ambassadorResponse(request: NextRequest) {
  const url = request.nextUrl;
  const { pathname } = url;
  // Files from /public, such as /brand/lockup.svg
  if (/\.\w+$/.test(pathname)) return NextResponse.next();

  // Only checks that a session exists. The API must verify it on every request.
  const signedIn = request.cookies.has('aw_ambassador_session');
  const isDashboard = pathname === '/dashboard' || pathname.startsWith('/dashboard/');

  if (isDashboard && !signedIn) {
    const next = pathname + url.search;
    url.pathname = '/login';
    url.search = '';
    if (next !== '/dashboard') url.searchParams.set('next', next);
    return NextResponse.redirect(url);
  }
  if (pathname === '/' || (signedIn && pathname === '/login')) {
    url.pathname = signedIn ? '/dashboard' : '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  url.pathname = `/ambassador${pathname}`;
  return NextResponse.rewrite(url);
}

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';

  // ambassador.alphawrite.ai / ambassador.localhost serves app/ambassador at its root,
  // so /dashboard there is app/ambassador/dashboard, not the main app's dashboard.
  if (hostname.startsWith('ambassador.')) {
    return withSecurityHeaders(ambassadorResponse(request));
  }
  if (url.pathname === '/ambassador' || url.pathname.startsWith('/ambassador/')) {
    url.pathname = '/';
    return withSecurityHeaders(NextResponse.redirect(url));
  }

  // Only treat admin.alphawrite.ai, admin.localhost, or admin.127.0.0.1 as admin subdomain
  const isAdminSubdomain =
    hostname.startsWith('admin.') ||
    hostname === 'admin.localhost' ||
    hostname === 'admin.127.0.0.1';

  // If on admin subdomain and at root, redirect to /admin/login
  if (
    isAdminSubdomain &&
    url.pathname === '/'
  ) {
    url.pathname = '/admin/login';
    const redirectResponse = NextResponse.redirect(url);
    // Add security headers to prevent clickjacking
    redirectResponse.headers.set('X-Frame-Options', 'DENY');
    redirectResponse.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
    return redirectResponse;
  }

  // Only allow /admin routes on admin subdomain
  if (
    url.pathname.startsWith('/admin') &&
    !isAdminSubdomain &&
    hostname !== 'localhost' &&
    hostname !== '127.0.0.1'
  ) {
    url.pathname = '/';
    const redirectResponse = NextResponse.redirect(url);
    // Add security headers to prevent clickjacking
    redirectResponse.headers.set('X-Frame-Options', 'DENY');
    redirectResponse.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
    return redirectResponse;
  }

  // Add security headers to all responses to prevent clickjacking
  const response = NextResponse.next();
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Content-Security-Policy', "frame-ancestors 'none'");
  
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}; 