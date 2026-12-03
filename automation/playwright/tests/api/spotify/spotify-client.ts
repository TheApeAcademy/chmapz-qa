// Helpers for the Spotify Web API suite (Client Credentials flow, public catalogue only).
// Credentials come from case-studies/spotify/.env (git-ignored). Nothing secret is logged.
import path from 'node:path';
import dotenv from 'dotenv';
import { expect, test, type APIRequestContext, type APIResponse } from '@playwright/test';

const ENV_PATH = path.resolve(__dirname, '../../../../../case-studies/spotify/.env');
dotenv.config({ path: ENV_PATH, quiet: true });

export const API = 'https://api.spotify.com/v1';
export const TOKEN_URL = 'https://accounts.spotify.com/api/token';

export const SKIP_MESSAGE =
  "Not run: waiting for the owner's developer app credentials. " +
  'Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to case-studies/spotify/.env ' +
  '(steps in case-studies/spotify/docs/05-api-test-notes.md).';

// Known public catalogue item used as the anchor for chained lookups.
// Rick Astley - "Never Gonna Give You Up". Album and artist IDs are read from this track at run time.
export const KNOWN_TRACK_ID = '4cOdK2wGLETKBW3PvgPWqT';

export function hasCredentials(): boolean {
  return Boolean(process.env.SPOTIFY_CLIENT_ID?.trim() && process.env.SPOTIFY_CLIENT_SECRET?.trim());
}

export function basicAuthHeader(clientId: string, clientSecret: string): string {
  return 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
}

let cached: { token: string; expiresAt: number } | undefined;

/** Client Credentials flow. Token is cached per worker until 60 s before expiry. */
export async function getAccessToken(request: APIRequestContext): Promise<string> {
  if (cached && Date.now() < cached.expiresAt) return cached.token;
  const res = await request.post(TOKEN_URL, {
    headers: {
      Authorization: basicAuthHeader(process.env.SPOTIFY_CLIENT_ID!.trim(), process.env.SPOTIFY_CLIENT_SECRET!.trim()),
    },
    form: { grant_type: 'client_credentials' },
  });
  // Do not print the body on failure: it never holds the secret, but keep logs minimal anyway.
  expect(res.status(), 'token request status').toBe(200);
  const body = await res.json();
  cached = { token: body.access_token, expiresAt: Date.now() + (body.expires_in - 60) * 1000 };
  return body.access_token;
}

/**
 * Parses a Retry-After header given in seconds. Returns null when the header is missing or invalid.
 * The wait is capped so a bad header can never hang the run.
 */
export function parseRetryAfter(value: string | undefined, maxSeconds = 30): number | null {
  if (value === undefined || value.trim() === '') return null;
  if (!/^\d+$/.test(value.trim())) return null;
  return Math.min(Number(value.trim()), maxSeconds);
}

/** Minimal shape of what the retry helper needs, so it can be unit-tested with a stub. */
export interface Getter<R extends { status(): number; headers(): Record<string, string> }> {
  get(url: string, options?: { headers?: Record<string, string> }): Promise<R>;
}

/**
 * GET with polite 429 handling: at most ONE retry, after the server's Retry-After (capped).
 * This suite never sends bursts; the helper exists so a 429 is handled per the docs, not ignored.
 */
export async function getWithRateLimit<R extends { status(): number; headers(): Record<string, string> }>(
  request: Getter<R>,
  url: string,
  headers: Record<string, string> = {},
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
): Promise<R> {
  const first = await request.get(url, { headers });
  if (first.status() !== 429) return first;
  const wait = parseRetryAfter(first.headers()['retry-after']) ?? 5;
  await sleep(wait * 1000);
  return request.get(url, { headers });
}

/** Authenticated GET against the Web API. Records the response time as a test annotation. */
export async function apiGet(request: APIRequestContext, pathAndQuery: string, token: string): Promise<APIResponse> {
  const started = Date.now();
  const res = await getWithRateLimit<APIResponse>(request, `${API}${pathAndQuery}`, { Authorization: `Bearer ${token}` });
  test.info().annotations.push({
    type: 'response-time-ms',
    description: `GET ${pathAndQuery} -> ${res.status()} in ${Date.now() - started} ms`,
  });
  return res;
}
