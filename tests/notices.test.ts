import { beforeEach, describe, expect, it, vi } from 'vitest';
import { revalidatePath } from 'next/cache';
import { send } from '@/lib/api/client';
import { saveNotices } from '@/features/shop/actions';
import { NOTICES } from '@/features/shop/notices';

vi.mock('@/lib/api/client', () => ({ send: vi.fn() }));
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

function formWith(unticked: string[] = []): FormData {
  const form = new FormData();
  for (const { key } of NOTICES) {
    if (!unticked.includes(key)) form.set(key, 'on');
  }
  return form;
}

describe('saveNotices', () => {
  beforeEach(() => {
    vi.mocked(send).mockReset();
    vi.mocked(revalidatePath).mockReset();
  });

  it('saves the payout email as off when it is unticked', async () => {
    const result = await saveNotices({}, formWith(['payout']));

    expect(result).toEqual({ ok: true });
    expect(send).toHaveBeenCalledWith(
      'PUT',
      '/v2/merchant/notification-preferences',
      Object.fromEntries(NOTICES.map(({ key }) => [key, key !== 'payout'])),
    );
    expect(revalidatePath).toHaveBeenCalledWith('/m/settings');
  });

  it('saves the payout email as on when it is ticked', async () => {
    const result = await saveNotices({}, formWith());

    expect(result).toEqual({ ok: true });
    expect(send).toHaveBeenCalledWith(
      'PUT',
      '/v2/merchant/notification-preferences',
      Object.fromEntries(NOTICES.map(({ key }) => [key, true])),
    );
    expect(revalidatePath).toHaveBeenCalledWith('/m/settings');
  });
});
