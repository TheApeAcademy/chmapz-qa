// Spotify Web API: public catalogue, happy paths (Client Credentials flow).
// Owner's own developer app only. Sequential, single requests; no load.
import { test, expect } from '@playwright/test';
import { apiGet, getAccessToken, hasCredentials, KNOWN_TRACK_ID, SKIP_MESSAGE } from './spotify-client';

test.describe('Spotify Web API - catalogue', () => {
  test.skip(!hasCredentials(), SKIP_MESSAGE);

  let token: string;
  test.beforeAll(async ({ request }) => {
    token = await getAccessToken(request);
  });

  test('SP-API-001 client credentials token is a usable bearer token', async ({ request }) => {
    expect(token).toMatch(/^\S{20,}$/);
    // A token that the API accepts is the real proof it is valid.
    const res = await apiGet(request, `/tracks/${KNOWN_TRACK_ID}`, token);
    expect(res.status()).toBe(200);
  });

  test('SP-API-002 search artist returns artist objects within the requested limit', async ({ request }) => {
    const res = await apiGet(request, '/search?q=Radiohead&type=artist&limit=5', token);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');
    const body = await res.json();
    expect(body.artists.limit).toBe(5);
    expect(body.artists.items.length).toBeGreaterThan(0);
    expect(body.artists.items.length).toBeLessThanOrEqual(5);
    for (const a of body.artists.items) {
      expect(a.type).toBe('artist');
      expect(typeof a.id).toBe('string');
      expect(typeof a.name).toBe('string');
    }
    expect(body.artists.items[0].name.toLowerCase()).toContain('radiohead');
  });

  test('SP-API-003 search with two types returns both result groups', async ({ request }) => {
    const res = await apiGet(request, '/search?q=Rosal%C3%ADa&type=track,album&limit=3', token);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('tracks.items');
    expect(body).toHaveProperty('albums.items');
    expect(body).not.toHaveProperty('artists');
  });

  test('SP-API-004 get track by ID returns a well-formed track', async ({ request }) => {
    const res = await apiGet(request, `/tracks/${KNOWN_TRACK_ID}`, token);
    expect(res.status()).toBe(200);
    const t = await res.json();
    expect(t.id).toBe(KNOWN_TRACK_ID);
    expect(t.type).toBe('track');
    expect(t.name).toMatch(/never gonna give you up/i);
    expect(t.duration_ms).toBeGreaterThan(0);
    expect(t.artists.length).toBeGreaterThan(0);
    expect(typeof t.album.id).toBe('string');
  });

  test('SP-API-005 album of the track lists the track (chained lookup)', async ({ request }) => {
    const track = await (await apiGet(request, `/tracks/${KNOWN_TRACK_ID}`, token)).json();
    const res = await apiGet(request, `/albums/${track.album.id}`, token);
    expect(res.status()).toBe(200);
    const album = await res.json();
    expect(album.id).toBe(track.album.id);
    expect(album.type).toBe('album');
    const ids = album.tracks.items.map((i: { id: string }) => i.id);
    expect(ids).toContain(KNOWN_TRACK_ID);
  });

  test('SP-API-006 artist of the track resolves (chained lookup)', async ({ request }) => {
    const track = await (await apiGet(request, `/tracks/${KNOWN_TRACK_ID}`, token)).json();
    const artistId = track.artists[0].id;
    const res = await apiGet(request, `/artists/${artistId}`, token);
    expect(res.status()).toBe(200);
    const artist = await res.json();
    expect(artist.id).toBe(artistId);
    expect(artist.type).toBe('artist');
    expect(artist.name).toMatch(/rick astley/i);
  });

  test('SP-API-007 market parameter adds playability information', async ({ request }) => {
    const res = await apiGet(request, `/tracks/${KNOWN_TRACK_ID}?market=ES`, token);
    expect(res.status()).toBe(200);
    const t = await res.json();
    // With a market, the API applies track relinking and reports is_playable.
    expect(typeof t.is_playable).toBe('boolean');
  });

  test('SP-API-008 search pagination: offset moves the window and paging links are set', async ({ request }) => {
    const p1 = await (await apiGet(request, '/search?q=love&type=track&limit=2&offset=0', token)).json();
    const p2 = await (await apiGet(request, '/search?q=love&type=track&limit=2&offset=2', token)).json();
    expect(p1.tracks.offset).toBe(0);
    expect(p2.tracks.offset).toBe(2);
    expect(p1.tracks.items).toHaveLength(2);
    expect(p2.tracks.items).toHaveLength(2);
    expect(p1.tracks.next).toBeTruthy();
    expect(p2.tracks.previous).toBeTruthy();
    const ids1 = p1.tracks.items.map((i: { id: string }) => i.id);
    for (const i of p2.tracks.items) expect(ids1).not.toContain(i.id);
  });
});
