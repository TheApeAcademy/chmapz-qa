import { test as base, expect } from '@playwright/test';
import { env } from '../config/env';
import { BookingClient, type Booking } from '../pages/restful-booker/BookingClient';
import { newBooking } from '../data/restful-booker';

type ApiFixtures = {
  api: BookingClient;
  /** Valid admin token, fetched once per test. */
  token: string;
  /** A fresh booking created before the test and deleted after it (even if the test fails). */
  booking: { id: number; data: Booking };
  /** Register extra booking ids for clean-up at the end of the test. */
  cleanup: (id: number) => void;
};

export const test = base.extend<ApiFixtures>({
  api: async ({ request }, use) => use(new BookingClient(request)),

  token: async ({ api }, use) => use(await api.token(env.restfulBookerUser, env.restfulBookerPass)),

  cleanup: async ({ api, token }, use) => {
    const ids: number[] = [];
    await use((id) => ids.push(id));
    for (const id of ids) await api.delete(id, token);
  },

  booking: async ({ api, cleanup }, use) => {
    const data = newBooking();
    const res = await api.create(data);
    expect(res.ok(), `create booking: ${res.status()}`).toBeTruthy();
    const { bookingid } = await res.json();
    cleanup(bookingid);
    await use({ id: bookingid, data });
  },
});

export { expect };
