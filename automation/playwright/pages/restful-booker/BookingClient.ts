import type { APIRequestContext, APIResponse } from '@playwright/test';

export type BookingDates = { checkin: string; checkout: string };
export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
};
export type BookingFilter = Partial<{ firstname: string; lastname: string; checkin: string; checkout: string }>;

/**
 * API "page object": one method per endpoint, returns raw APIResponse so tests assert status and body.
 * Auth is a cookie `token=<value>` from POST /auth (or HTTP Basic, which the API also accepts).
 */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  auth(username: string, password: string): Promise<APIResponse> {
    return this.request.post('/auth', { data: { username, password } });
  }

  async token(username: string, password: string): Promise<string> {
    const body = await (await this.auth(username, password)).json();
    if (!body.token) throw new Error(`No token returned: ${JSON.stringify(body)}`);
    return body.token;
  }

  list(filter: BookingFilter = {}): Promise<APIResponse> {
    return this.request.get('/booking', { params: filter });
  }

  get(id: number | string, accept = 'application/json'): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, { headers: { Accept: accept } });
  }

  create(booking: unknown): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  createRaw(body: string): Promise<APIResponse> {
    return this.request.post('/booking', { data: body, headers: { 'Content-Type': 'application/json' } });
  }

  update(id: number, booking: unknown, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, { data: booking, headers: BookingClient.auth(token) });
  }

  partialUpdate(id: number, fields: Partial<Booking>, token?: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, { data: fields, headers: BookingClient.auth(token) });
  }

  delete(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, { headers: BookingClient.auth(token) });
  }

  private static auth(token?: string): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }
}
