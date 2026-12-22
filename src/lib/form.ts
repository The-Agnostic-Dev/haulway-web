import { unstable_rethrow } from 'next/navigation';
import { ApiError, fieldErrors } from './api/error';

/** What a server action gives back to its form. */
export interface FormState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Shown once, such as a new API key. */
  secret?: string;
}

export const text = (form: FormData, name: string): string => {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim() : '';
};
export const optional = (form: FormData, name: string): string | undefined =>
  text(form, name) || undefined;
export const checked = (form: FormData, name: string): boolean => form.get(name) === 'on';

/** Runs an action and turns errors of the API into messages next to the fields. */
export async function attempt(run: () => Promise<FormState | void>): Promise<FormState> {
  try {
    return (await run()) ?? { ok: true };
  } catch (error) {
    unstable_rethrow(error);
    if (error instanceof ApiError) return { message: error.message, errors: fieldErrors(error) };
    console.error(error);
    return { message: 'Something went wrong. Try again in a moment.' };
  }
}
