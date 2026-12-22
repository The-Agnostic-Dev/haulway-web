import 'server-only';
import { redirect, unstable_rethrow } from 'next/navigation';
import { env } from '../env';
import { readSession } from '../session';
import { ApiError } from './error';

type Query = Record<string, string | number | boolean | null | undefined>;

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  query?: Query;
  body?: unknown;
  idempotencyKey?: string;
  /** Leave out the session, for sign-in and public tracking. */
  anonymous?: boolean;
}

export function toSearch(query: Query = {}): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(name, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : '';
}

export async function apiResponse(path: string, options: Options = {}): Promise<Response> {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (!options.anonymous) {
    const session = await readSession();
    if (session.token) headers.authorization = `Bearer ${session.token}`;
    if (session.merchantId) headers['x-merchant-id'] = session.merchantId;
  }
  if (options.body !== undefined) headers['content-type'] = 'application/json';
  if (options.idempotencyKey) headers['idempotency-key'] = options.idempotencyKey;
  return fetch(`${env.apiUrl}${path}${toSearch(options.query)}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
}

/** The whole answer. Use `get` or `send` when only `data` matters. */
export async function api<T>(path: string, options: Options = {}): Promise<T> {
  let response: Response;
  try {
    response = await apiResponse(path, options);
  } catch (error) {
    // Next.js uses errors of its own, such as for a page that needs cookies.
    unstable_rethrow(error);
    throw new ApiError(503, 'unreachable', 'We could not reach the server. Try again in a moment.');
  }
  if (response.status === 401 && !options.anonymous) redirect('/session-ended');
  if (!response.ok) throw await ApiError.from(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function get<T>(path: string, query?: Query): Promise<T> {
  return (await api<{ data: T }>(path, { query })).data;
}

export async function send<T>(
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  path: string,
  body?: unknown,
  extra: Pick<Options, 'idempotencyKey' | 'anonymous'> = {},
): Promise<T> {
  const answer = await api<{ data: T } | undefined>(path, { method, body, ...extra });
  return answer?.data as T;
}
