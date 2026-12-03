// Spotify Web API: negative cases (auth, invalid IDs, bad parameters).
// Each check is a single request. Expected codes come from the public Web API reference;
// cases marked "confirm on first run" are the least certain and are listed in 05-api-test-notes.md.
import { test, expect } from '@playwright/test';
import {
  API,
  apiGet,
  basicAuthHeader,
  getAccessToken,
  hasCredentials,
  KNOWN_TRACK_ID,
  SKIP_MESSAGE,
  TOKEN_URL,
} from './spotify-client';

async function expectErrorBody(res: { json(): Promise<any> }, status: number) {
  const body = await res.json();
  expect(body.error.status).toBe(status);
  expect(typeof body.error.message).toBe('string');
}

test.describe('Spotify Web API - errors', () => {
  test.skip(!hasCredentials(), SKIP_MESSAGE);

  let token: string;
  test.beforeAll(async ({ request }) => {
    token = await getAccessToken(request);
  });

  test('SP-API-010 missing token is rejected with 401', async ({ request }) => {
    const res = await request.get(`${API}/tracks/${KNOWN_TRACK_ID}`);
    expect(res.status()).toBe(401);
    await expectErrorBody(res, 401);
  });

  test('SP-API-011 invalid token is rejected with 401', async ({ request }) => {
    const res = await request.get(`${API}/tracks/${KNOWN_TRACK_ID}`, {
      headers: { Authorization: 'Bearer not-a-real-token' },
    });
    expect(res.status()).toBe(401);
    await expectErrorBody(res, 401);
  });

  test('SP-API-012 malformed track ID returns 400', async ({ request }) => {
    const res = await apiGet(request, '/tracks/not-a-valid-id!', token);
    expect(res.status()).toBe(400);
    await expectErrorBody(res, 400);
  });

  test('SP-API-013 well-formed but unknown track ID returns 404 (confirm on first run)', async ({ request }) => {
    const res = await apiGet(request, '/tracks/0000000000000000000000', token);
    expect(res.status()).toBe(404);
    await expectErrorBody(res, 404);
  });

  test('SP-API-014 search without q returns 400', async ({ request }) => {
    const res = await apiGet(request, '/search?type=artist', token);
    expect(res.status()).toBe(400);
    await expectErrorBody(res, 400);
  });

  test('SP-API-015 search with an unknown type returns 400', async ({ request }) => {
    const res = await apiGet(request, '/search?q=test&type=spaceship', token);
    expect(res.status()).toBe(400);
    await expectErrorBody(res, 400);
  });

  test('SP-API-016 search limit above any documented maximum returns 400', async ({ request }) => {
    const res = await apiGet(request, '/search?q=test&type=track&limit=1000', token);
    expect(res.status()).toBe(400);
    await expectErrorBody(res, 400);
  });

  test('SP-API-017 negative offset returns 400', async ({ request }) => {
    const res = await apiGet(request, '/search?q=test&type=track&offset=-1', token);
    expect(res.status()).toBe(400);
    await expectErrorBody(res, 400);
  });

  test('SP-API-018 invalid market code returns 400 (confirm on first run)', async ({ request }) => {
    const res = await apiGet(request, `/tracks/${KNOWN_TRACK_ID}?market=ZZ`, token);
    expect(res.status()).toBe(400);
    await expectErrorBody(res, 400);
  });

  test('SP-API-019 wrong client secret is refused by the token endpoint', async ({ request }) => {
    // One request with the owner's own client ID and a deliberately wrong secret. Not repeated.
    const res = await request.post(TOKEN_URL, {
      headers: { Authorization: basicAuthHeader(process.env.SPOTIFY_CLIENT_ID!.trim(), 'wrong-secret') },
      form: { grant_type: 'client_credentials' },
    });
    expect([400, 401]).toContain(res.status());
    const body = await res.json();
    expect(body.error).toBe('invalid_client');
  });
});
