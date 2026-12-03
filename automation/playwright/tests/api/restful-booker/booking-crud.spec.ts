import { test, expect } from '../../../fixtures/restful-booker';
import { newBooking } from '../../../data/restful-booker';
import { schemaErrors } from '../../../utils/schema';

test.describe('Restful-Booker booking CRUD', () => {
  test('RB-TC-010 create a booking', { tag: ['@api', '@smoke'] }, async ({ api, cleanup }) => {
    const data = newBooking();
    const res = await api.create(data);
    // Observed quirk RB-Q03: create answers 200 OK (convention: 201 Created with a Location header).
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('application/json');
    const body = await res.json();
    cleanup(body.bookingid);
    expect(schemaErrors('booking-created', body)).toEqual([]);
    expect(body.booking).toEqual(data);
  });

  test('RB-TC-011 read a booking by id', { tag: ['@api', '@smoke'] }, async ({ api, booking }) => {
    const res = await api.get(booking.id);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(schemaErrors('booking', body)).toEqual([]);
    expect(body).toEqual(booking.data);
  });

  test('RB-TC-012 read a booking as XML', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.get(booking.id, 'application/xml');
    expect(res.status()).toBe(200);
    const text = await res.text();
    expect(text).toMatch(/^<\?xml/);
    expect(text).toContain(`<lastname>${booking.data.lastname}</lastname>`);
    // Observed quirk RB-Q04: XML body is served with Content-Type text/html.
    test.info().annotations.push({ type: 'content-type', description: res.headers()['content-type'] });
  });

  test('RB-TC-013 full update with a token cookie', { tag: '@api' }, async ({ api, booking, token }) => {
    const changed = { ...booking.data, firstname: 'Updated', totalprice: 999, depositpaid: false };
    const res = await api.update(booking.id, changed, token);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(changed);
    expect(await (await api.get(booking.id)).json()).toEqual(changed);
  });

  test('RB-TC-014 full update with HTTP Basic auth', { tag: '@api' }, async ({ playwright, booking, baseURL }) => {
    const ctx = await playwright.request.newContext({
      baseURL,
      httpCredentials: { username: 'admin', password: 'password123', send: 'always' },
      extraHTTPHeaders: { Accept: 'application/json' },
    });
    const changed = { ...booking.data, lastname: `${booking.data.lastname}B` };
    const res = await ctx.put(`/booking/${booking.id}`, { data: changed });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual(changed);
    await ctx.dispose();
  });

  test('RB-TC-015 partial update changes only the sent fields', { tag: '@api' }, async ({ api, booking, token }) => {
    const res = await api.partialUpdate(booking.id, { additionalneeds: 'Late checkout' }, token);
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual({ ...booking.data, additionalneeds: 'Late checkout' });
  });

  test('RB-TC-016 delete a booking, then it is gone', { tag: ['@api', '@smoke'] }, async ({ api, booking, token }) => {
    const res = await api.delete(booking.id, token);
    // Observed quirk RB-Q05: delete answers 201 Created (convention: 204 No Content or 200 OK).
    expect(res.status()).toBe(201);
    expect((await api.get(booking.id)).status()).toBe(404);
  });

  test('RB-TC-017 list returns booking ids including a new one', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.list();
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(schemaErrors('booking-ids', body)).toEqual([]);
    expect(body).toContainEqual({ bookingid: booking.id });
  });
});

test.describe('Restful-Booker filters', () => {
  test('RB-TC-020 filter by first and last name finds exactly the booking', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.list({ firstname: booking.data.firstname, lastname: booking.data.lastname });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([{ bookingid: booking.id }]);
  });

  test('RB-TC-021 filter by a name that does not exist returns an empty list', { tag: '@api' }, async ({ api }) => {
    const res = await api.list({ lastname: `NoSuchGuest${Date.now()}` });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([]);
  });

  test('RB-TC-022 filter by checkin date includes a booking that starts after it', { tag: '@api' }, async ({ api, booking }) => {
    // Documented as "checkin >= date". Use the day before the booking's checkin.
    const res = await api.list({ checkin: '2027-02-28' });
    expect(res.status()).toBe(200);
    expect(await res.json()).toContainEqual({ bookingid: booking.id });
  });

  test('RB-TC-023 filter by checkout date includes a booking that ends before it', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.list({ checkout: '2027-03-06' });
    expect(res.status()).toBe(200);
    expect(await res.json()).toContainEqual({ bookingid: booking.id });
  });

  test('RB-TC-024 filters can be combined (name and checkin)', { tag: '@api' }, async ({ api, booking }) => {
    const res = await api.list({ lastname: booking.data.lastname, checkin: '2027-02-28' });
    expect(res.status()).toBe(200);
    expect(await res.json()).toEqual([{ bookingid: booking.id }]);
  });
});
