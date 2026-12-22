import { NextResponse, type NextRequest } from 'next/server';
import { apiResponse } from '@/lib/api/client';
import { ApiError } from '@/lib/api/error';
import { downloadPath } from '@/lib/downloads';

/** The browser has no token for the API, so downloads go through here. */
export async function GET(request: NextRequest, context: RouteContext<'/files/[...path]'>) {
  const path = downloadPath((await context.params).path);
  if (!path) return new NextResponse('Not found', { status: 404 });
  const answer = await apiResponse(path, {
    query: Object.fromEntries(request.nextUrl.searchParams),
  });
  if (answer.status === 401) return NextResponse.redirect(new URL('/session-ended', request.url));
  if (!answer.ok) {
    const error = await ApiError.from(answer);
    return new NextResponse(error.message, { status: error.status });
  }
  const headers = new Headers({ 'cache-control': 'private, no-store' });
  for (const name of ['content-type', 'content-disposition']) {
    const value = answer.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new NextResponse(answer.body, { headers });
}
