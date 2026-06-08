import { describe, it, expect, vi, afterEach } from 'vitest';
import { getCategories, getQuestions, ApiError } from './api.js';

function mockFetchOnce({ ok = true, status = 200, body = [] }) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok, status, json: async () => body }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('getCategories', () => {
  it('parses and returns the JSON body on 200', async () => {
    const data = [{ id: 'agent-fundamentals', name: 'Agent Fundamentals', questionCount: 5 }];
    mockFetchOnce({ body: data });
    await expect(getCategories()).resolves.toEqual(data);
    expect(fetch).toHaveBeenCalledWith('/api/categories');
  });

  it('throws an ApiError carrying the status on a non-2xx response', async () => {
    mockFetchOnce({ ok: false, status: 500, body: { error: 'boom' } });
    await expect(getCategories()).rejects.toMatchObject({ name: 'ApiError', status: 500 });
  });

  it('throws an ApiError with status 0 on a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network down')));
    const err = await getCategories().catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
  });
});

describe('getQuestions', () => {
  it('requests the encoded category questions URL and returns the body', async () => {
    const data = [{ id: 'af-1', prompt: 'Q?', options: ['a', 'b'], correctIndex: 1, explanation: 'b' }];
    mockFetchOnce({ body: data });
    await expect(getQuestions('agent-fundamentals')).resolves.toEqual(data);
    expect(fetch).toHaveBeenCalledWith('/api/categories/agent-fundamentals/questions');
  });

  it('throws an ApiError on 404 for an unknown category', async () => {
    mockFetchOnce({ ok: false, status: 404, body: { error: 'Category not found' } });
    await expect(getQuestions('nope')).rejects.toMatchObject({ name: 'ApiError', status: 404 });
  });
});
