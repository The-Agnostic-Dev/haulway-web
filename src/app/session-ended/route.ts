import { NextResponse, type NextRequest } from 'next/server';
import { endSession } from '@/lib/session';

/** Pages cannot remove a cookie while they render, so they send people here. */
export async function GET(request: NextRequest) {
  await endSession();
  return NextResponse.redirect(new URL('/sign-in?ended=1', publicOrigin(request)));
}

function publicOrigin(request: NextRequest): string {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const protocol =
    request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol.replace(':', '');
  return host ? `${protocol}://${host}` : request.nextUrl.origin;
}
