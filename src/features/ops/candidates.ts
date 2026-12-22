'use server';

import { get } from '@/lib/api/client';
import type { Candidate } from '@/lib/api/ops-types';

export async function loadCandidates(orderId: string): Promise<Candidate[]> {
  return get<Candidate[]>(`/v2/ops/orders/${orderId}/candidates`);
}
