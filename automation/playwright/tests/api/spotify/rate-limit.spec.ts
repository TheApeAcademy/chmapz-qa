// Rate-limit handling, tested offline with a stub. No request reaches Spotify,
// so these tests run with or without credentials.
import { test, expect } from '@playwright/test';
import { getWithRateLimit, parseRetryAfter } from './spotify-client';

type StubResponse = { status(): number; headers(): Record<string, string> };

function stub(responses: Array<{ status: number; retryAfter?: string }>) {
  let calls = 0;
  return {
    get calls() {
      return calls;
    },
    async get(): Promise<StubResponse> {
      const r = responses[Math.min(calls, responses.length - 1)];
      calls++;
      return {
        status: () => r.status,
        headers: (): Record<string, string> => (r.retryAfter === undefined ? {} : { 'retry-after': r.retryAfter }),
      };
    },
  };
}

test.describe('Spotify Web API - rate-limit helper (offline)', () => {
  test('SP-API-020 parseRetryAfter reads seconds, rejects junk and caps long waits', () => {
    expect(parseRetryAfter('5')).toBe(5);
    expect(parseRetryAfter('0')).toBe(0);
    expect(parseRetryAfter(undefined)).toBeNull();
    expect(parseRetryAfter('')).toBeNull();
    expect(parseRetryAfter('abc')).toBeNull();
    expect(parseRetryAfter('-3')).toBeNull();
    expect(parseRetryAfter('120')).toBe(30);
    expect(parseRetryAfter('120', 200)).toBe(120);
  });

  test('SP-API-021 a 429 is retried once after Retry-After, then succeeds', async () => {
    const s = stub([{ status: 429, retryAfter: '2' }, { status: 200 }]);
    const waits: number[] = [];
    const res = await getWithRateLimit(s, 'https://example.invalid', {}, async (ms) => {
      waits.push(ms);
    });
    expect(res.status()).toBe(200);
    expect(s.calls).toBe(2);
    expect(waits).toEqual([2000]);
  });

  test('SP-API-022 repeated 429 is retried only once (no retry storm)', async () => {
    const s = stub([{ status: 429, retryAfter: '1' }, { status: 429, retryAfter: '1' }, { status: 200 }]);
    const res = await getWithRateLimit(s, 'https://example.invalid', {}, async () => {});
    expect(res.status()).toBe(429);
    expect(s.calls).toBe(2);
  });

  test('SP-API-023 non-429 responses are returned without a retry', async () => {
    const s = stub([{ status: 404 }]);
    const res = await getWithRateLimit(s, 'https://example.invalid', {}, async () => {
      throw new Error('must not wait');
    });
    expect(res.status()).toBe(404);
    expect(s.calls).toBe(1);
  });
});
