import { NextResponse, type NextRequest } from 'next/server';

/** Sends people without a session to sign in, and back to where they were going after that. */
export function proxy(request: NextRequest) {
  if (request.cookies.has('hw_session')) return NextResponse.next();
  const url = new URL('/sign-in', request.url);
  url.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/m/:path*', '/ops/:path*', '/support/:path*'] };
