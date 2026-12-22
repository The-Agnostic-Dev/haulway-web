export type SearchParams = Record<string, string | undefined>;
type RawParams = Record<string, string | string[] | undefined>;

export async function readParams(input: Promise<RawParams>): Promise<SearchParams> {
  const raw = await input;
  return Object.fromEntries(
    Object.entries(raw).map(([name, value]) => [name, Array.isArray(value) ? value[0] : value]),
  );
}

/** Keeps the filters that are set and changes some. An undefined value removes a filter. */
export function withParams(path: string, params: SearchParams, change: SearchParams): string {
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries({ ...params, ...change })) {
    if (value) search.set(name, value);
  }
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}

/** Only our own pages. "//evil.example" and "/\evil.example" leave the site in a browser. */
export function safeNext(next: string | null | undefined, fallback: string): string {
  if (!next || !/^\/(?![/\\])/.test(next)) return fallback;
  return next;
}
