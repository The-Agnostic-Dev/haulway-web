interface ErrorBody {
  error?: { code?: string; message?: string; details?: unknown };
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static async from(response: Response): Promise<ApiError> {
    const body = (await response.json().catch(() => ({}))) as ErrorBody;
    return new ApiError(
      response.status,
      body.error?.code ?? 'unknown',
      body.error?.message ?? 'Something went wrong. Try again in a moment.',
      body.error?.details,
    );
  }
}

/** Field errors from the API, by field name. */
export function fieldErrors(error: ApiError): Record<string, string> {
  const { fields } = (error.details ?? {}) as { fields?: { field: string; message: string }[] };
  const out: Record<string, string> = {};
  for (const { field, message } of fields ?? []) out[field] ??= message;
  return out;
}
