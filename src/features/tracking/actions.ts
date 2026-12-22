'use server';

import { revalidatePath } from 'next/cache';
import { send } from '@/lib/api/client';
import { attempt, optional, text, type FormState } from '@/lib/form';

export async function rate(code: string, _: FormState, form: FormData): Promise<FormState> {
  return attempt(async () => {
    await send(
      'POST',
      `/v2/track/${encodeURIComponent(code)}/rating`,
      {
        stars: Number(text(form, 'stars')),
        tags: form.getAll('tags'),
        comment: optional(form, 'comment') ?? null,
      },
      { anonymous: true },
    );
    revalidatePath(`/t/${code}`);
  });
}
