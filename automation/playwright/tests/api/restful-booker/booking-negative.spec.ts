import { test, expect } from '../../../fixtures/restful-booker';
import { newBooking } from '../../../data/restful-booker';

const MISSING_ID = 999999999;

test.describe('Restful-Booker access control', () => {
  test('RB-TC-030 update without a token is refused', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.update(booking.id, { ...booking.data, firstname: 'Hacker' });
    // Observed quirk RB-Q06: missing credentials answer 403 Forbidden (convention: 401 Unauthorized).
    expect(res.status()).toBe(403);
    expect((await (await api.get(booking.id)).json()).firstname).toBe(booking.data.firstname);
  });

  test('RB-TC-031 update with an invalid token is refused', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.update(booking.id, booking.data, 'not-a-real-token');
    expect(res.status()).toBe(403);
  });

  test('RB-TC-032 partial update without a token is refused', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.partialUpdate(booking.id, { firstname: 'Hacker' });
    expect(res.status()).toBe(403);
  });

  test('RB-TC-033 delete without a token is refused and the booking stays', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.delete(booking.id);
    expect(res.status()).toBe(403);
    expect((await api.get(booking.id)).status()).toBe(200);
  });
});

test.describe('Restful-Booker missing resources', () => {
  test('RB-TC-040 read a booking that does not exist', { tag: '@api' }, async ({ api }) => {
    const res = await api.get(MISSING_ID);
    expect(res.status()).toBe(404);
  });

  test('RB-TC-041 read with a non-numeric id', { tag: '@api' }, async ({ api }) => {
    expect((await api.get('abc')).status()).toBe(404);
  });

  test('RB-TC-042 update a booking that does not exist', { tag: '@api' }, async ({ api, token }) => {
    const res = await api.update(MISSING_ID, newBooking(), token);
    // Observed quirk RB-Q07: 405 Method Not Allowed for a missing resource (convention: 404 Not Found).
    expect(res.status()).toBe(405);
  });

  test('RB-TC-043 partial update a booking that does not exist', { tag: '@api' }, async ({ api, token }) => {
    expect((await api.partialUpdate(MISSING_ID, { firstname: 'X' }, token)).status()).toBe(405);
  });

  test('RB-TC-044 delete twice: second delete is refused', { tag: '@api' }, async ({ api, booking, token }) => {
    expect((await api.delete(booking.id, token)).status()).toBe(201);
    // Same quirk RB-Q07: 405 for a resource that no longer exists.
    expect((await api.delete(booking.id, token)).status()).toBe(405);
  });
});

test.describe('Restful-Booker input validation', () => {
  test('RB-TC-050 malformed JSON is rejected with 400', { tag: '@api' }, async ({ api }) => {
    const res = await api.createRaw('{"firstname": "broken"');
    expect(res.status()).toBe(400);
  });

  test('RB-TC-051 full update with a partial body is rejected with 400', { tag: '@api' }, async ({ api, booking, token }) => {
    expect((await api.update(booking.id, { firstname: 'OnlyThis' }, token)).status()).toBe(400);
  });

  /**
   * The API should refuse invalid bookings with 400 Bad Request.
   * Each case below was observed to behave differently on 2026-12-03; see practice/restful-booker/defects.md.
   * test.fail() keeps the suite green while the defect exists and flags it if the API is fixed.
   */
  const invalid = [
    { id: 'RB-001', case: 'required fields missing', body: { firstname: 'OnlyFirstName' } },
    { id: 'RB-002', case: 'totalprice is not a number', body: newBooking({ totalprice: 'abc' as unknown as number }) },
    { id: 'RB-003', case: 'checkout is before checkin', body: newBooking({ bookingdates: { checkin: '2027-02-10', checkout: '2027-02-01' } }) },
    { id: 'RB-004', case: 'checkin is not a date', body: newBooking({ bookingdates: { checkin: 'not-a-date', checkout: '2027-02-01' } }) },
    { id: 'RB-005', case: 'totalprice is negative', body: newBooking({ totalprice: -50 }) },
  ];

  for (const c of invalid) {
    test(`RB-TC-052 invalid booking is rejected with 400: ${c.case}`, { tag: '@api' }, async ({ api, cleanup }) => {
      test.fail(true, `Known defect ${c.id}`);
      test.info().annotations.push({ type: 'defect', description: c.id });
      const res = await api.create(c.body);
      test.info().annotations.push({ type: 'observed-status', description: String(res.status()) });
      if (res.ok()) {
        const body = await res.json();
        cleanup(body.bookingid);
        test.info().annotations.push({ type: 'stored-as', description: JSON.stringify(body.booking) });
      }
      expect(res.status()).toBe(400);
    });
  }
});
