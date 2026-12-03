import { test, expect } from '../../../fixtures/restful-booker';
import { env } from '../../../config/env';

test.describe('Restful-Booker health and auth', () => {
  test('RB-TC-001 health check responds', { tag: ['@api', '@smoke'] }, async ({ api }) => {
    const res = await api.ping();
    // Observed quirk RB-Q01: a health check answers 201 Created (convention: 200 OK).
    expect(res.status()).toBe(201);
    expect(await res.text()).toBe('Created');
  });

  test('RB-TC-002 valid credentials return a token', { tag: ['@api', '@smoke'] }, async ({ api }) => {
    const res = await api.auth(env.restfulBookerUser, env.restfulBookerPass);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toEqual({ token: expect.stringMatching(/^[a-f0-9]{15}$/) });
  });

  test('RB-TC-003 each login issues a different token', { tag: '@api' }, async ({ api }) => {
    const a = await api.token(env.restfulBookerUser, env.restfulBookerPass);
    const b = await api.token(env.restfulBookerUser, env.restfulBookerPass);
    expect(a).not.toBe(b);
  });

  const badLogins = [
    { case: 'wrong password', body: [env.restfulBookerUser, 'not-the-password'] },
    { case: 'unknown user', body: ['nobody', env.restfulBookerPass] },
    { case: 'empty credentials', body: ['', ''] },
  ] as const;

  for (const b of badLogins) {
    test(`RB-TC-004 bad login (${b.case}) returns no token`, { tag: '@api' }, async ({ api }) => {
      const res = await api.auth(b.body[0], b.body[1]);
      // Observed quirk RB-Q02: failed login answers 200 OK with a reason (convention: 401 Unauthorized).
      expect(res.status()).toBe(200);
      expect(await res.json()).toEqual({ reason: 'Bad credentials' });
    });
  }
});
