import type { Booking } from '../pages/restful-booker/BookingClient';

/** Unique, recognisable test data so parallel runs never collide and leftovers are easy to spot. */
export function newBooking(overrides: Partial<Booking> = {}): Booking {
  const run = `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
  return {
    firstname: 'QaPw',
    lastname: `Run${run}`,
    totalprice: 245,
    depositpaid: true,
    bookingdates: { checkin: '2027-03-01', checkout: '2027-03-05' },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
