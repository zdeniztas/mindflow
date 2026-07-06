import type { StateResponse } from '../shared/types';

export class ApiFailure extends Error {}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    throw new ApiFailure(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  state: () => call<StateResponse>('/api/state'),
  vote: (optionIndex: number) => call<{ tally: number[]; myVote: number }>('/api/vote', { optionIndex }),
};
