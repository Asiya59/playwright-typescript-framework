import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Booking } from './schemas';

const jsonHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
};

/**
 * Thin wrapper around Restful Booker.
 * Methods return the raw response. Tests decide what status and body are correct,
 * including the odd cases (create is 200, delete is 201, a bad password is still 200).
 * The client does not hide those details inside a "success" object.
 */
export class BookingClient {
  // Heroku can be slow to wake up. This is a request limit, not a sleep.
  private readonly timeout = 45_000;

  constructor(private readonly request: APIRequestContext) {}

  /** The token from POST /auth is sent back as a cookie, not as a Bearer header. */
  private withToken(token: string): Record<string, string> {
    return {
      ...jsonHeaders,
      Cookie: `token=${token}`,
    };
  }

  /**
   * GET /ping.
   * The body and status are left to the test. This call does not send an auth cookie.
   */
  ping(): Promise<APIResponse> {
    return this.request.get('/ping', {
      timeout: this.timeout,
    });
  }

  auth(username: string, password: string): Promise<APIResponse> {
    return this.request.post('/auth', {
      headers: jsonHeaders,
      data: { username, password },
      timeout: this.timeout,
    });
  }

  /**
   * POST /auth with a caller-supplied body.
   * auth() always sends both fields. A test can omit one, or send them empty.
   */
  postAuthBody(body: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/auth', {
      headers: jsonHeaders,
      data: body,
      timeout: this.timeout,
    });
  }

  /**
   * POST /auth with a raw body and an explicit content type.
   * postAuthBody always sends JSON. A string here is sent unchanged,
   * so a test can pass the right password under a content type this route refuses.
   */
  postAuthRaw(body: string, contentType: string): Promise<APIResponse> {
    return this.request.post('/auth', {
      headers: {
        Accept: 'application/json',
        'Content-Type': contentType,
      },
      data: body,
      timeout: this.timeout,
    });
  }

  createBooking(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', {
      headers: jsonHeaders,
      data: booking,
      timeout: this.timeout,
    });
  }

  /**
   * POST /booking with a caller-supplied body.
   * A string is sent unchanged, so a test can pass text that is not JSON.
   * An object is serialized as JSON, the same way createBooking does.
   */
  postBookingBody(body: string | Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/booking', {
      headers: jsonHeaders,
      data: body,
      timeout: this.timeout,
    });
  }

  /**
   * POST /booking with a raw body and an explicit content type.
   * postBookingBody always sends JSON. A string here is sent unchanged,
   * so a test can pass XML. Accept stays JSON: the response shape is the test's to check.
   */
  postBookingRaw(body: string, contentType: string): Promise<APIResponse> {
    return this.request.post('/booking', {
      headers: {
        Accept: 'application/json',
        'Content-Type': contentType,
      },
      data: body,
      timeout: this.timeout,
    });
  }

  getBooking(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, {
      headers: { Accept: 'application/json' },
      timeout: this.timeout,
    });
  }

  /**
   * GET /booking/:id with an explicit Accept value.
   * getBooking always asks for JSON. A test that varies the header uses this.
   */
  getBookingAccepting(id: number, accept: string): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, {
      headers: { Accept: accept },
      timeout: this.timeout,
    });
  }

  /**
   * GET /booking/<segment> where the segment is not a plain positive integer.
   * getBooking always sends a number. A test can send 0, a negative, a word,
   * or an id with a suffix the server still reads as that booking.
   */
  getBookingAt(segment: string): Promise<APIResponse> {
    return this.request.get(`/booking/${segment}`, {
      headers: { Accept: 'application/json' },
      timeout: this.timeout,
    });
  }

  /**
   * GET /booking?checkin=&checkout=
   * Returns booking ids. The test decides which dates count as a match.
   */
  findBookingsByDate(checkin: string, checkout: string): Promise<APIResponse> {
    return this.request.get('/booking', {
      headers: { Accept: 'application/json' },
      params: { checkin, checkout },
      timeout: this.timeout,
    });
  }

  /**
   * GET /booking with optional name and date filters.
   * The API matches the full name, and the match is case-sensitive.
   * When both checkin and checkout are set, the stay must sit strictly
   * inside that window, the same rule as findBookingsByDate.
   * An empty filter list returns every booking id.
   */
  getBookingIds(
    filters: {
      firstname?: string;
      lastname?: string;
      checkin?: string;
      checkout?: string;
    } = {},
  ): Promise<APIResponse> {
    const params: Record<string, string> = {};
    if (filters.firstname !== undefined) {
      params.firstname = filters.firstname;
    }
    if (filters.lastname !== undefined) {
      params.lastname = filters.lastname;
    }
    if (filters.checkin !== undefined) {
      params.checkin = filters.checkin;
    }
    if (filters.checkout !== undefined) {
      params.checkout = filters.checkout;
    }

    return this.request.get('/booking', {
      headers: { Accept: 'application/json' },
      params,
      timeout: this.timeout,
    });
  }

  updateBooking(id: number, booking: Booking, token: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, {
      headers: this.withToken(token),
      data: booking,
      timeout: this.timeout,
    });
  }

  /**
   * PUT /booking/:id with a caller-supplied body.
   * A test can send a body that is not a full booking. PATCH is the partial update.
   */
  replaceBookingBody(
    id: number,
    body: Record<string, unknown>,
    token: string,
  ): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, {
      headers: this.withToken(token),
      data: body,
      timeout: this.timeout,
    });
  }

  /** PATCH sends only the fields that should change. */
  partialUpdateBooking(id: number, patch: Partial<Booking>, token: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      headers: this.withToken(token),
      data: patch,
      timeout: this.timeout,
    });
  }

  /**
   * PATCH /booking/:id with a caller-supplied body.
   * partialUpdateBooking types the body as Partial<Booking>, so a stay must
   * include both days. A test can send a date object that is missing checkout.
   */
  patchBookingBody(id: number, body: Record<string, unknown>, token: string): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      headers: this.withToken(token),
      data: body,
      timeout: this.timeout,
    });
  }

  /**
   * DELETE with HTTP Basic credentials instead of the token cookie.
   * The demo admin is accepted this way. A wrong password is refused.
   * Delete has no body, so this does not send a JSON content type.
   */
  deleteBookingWithBasicAuth(id: number, username: string, password: string): Promise<APIResponse> {
    const encoded = btoa(`${username}:${password}`);
    return this.request.delete(`/booking/${id}`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Basic ${encoded}`,
      },
      timeout: this.timeout,
    });
  }

  /**
   * PUT with HTTP Basic credentials instead of the token cookie.
   * PUT replaces the whole booking. The demo admin is accepted this way.
   */
  updateBookingWithBasicAuth(
    id: number,
    booking: Booking,
    username: string,
    password: string,
  ): Promise<APIResponse> {
    const encoded = btoa(`${username}:${password}`);
    return this.request.put(`/booking/${id}`, {
      headers: {
        ...jsonHeaders,
        Authorization: `Basic ${encoded}`,
      },
      data: booking,
      timeout: this.timeout,
    });
  }

  /**
   * PATCH with HTTP Basic credentials instead of the token cookie.
   * The demo admin is accepted this way. A Bearer token is not.
   */
  partialUpdateBookingWithBasicAuth(
    id: number,
    patch: Partial<Booking>,
    username: string,
    password: string,
  ): Promise<APIResponse> {
    const encoded = btoa(`${username}:${password}`);
    return this.request.patch(`/booking/${id}`, {
      headers: {
        ...jsonHeaders,
        Authorization: `Basic ${encoded}`,
      },
      data: patch,
      timeout: this.timeout,
    });
  }

  /**
   * PATCH with the Cookie header supplied by the caller.
   * partialUpdateBooking always sends `token=<value>`. A test can change the
   * cookie name, quote the value, add another cookie, or send an empty token.
   */
  partialUpdateBookingWithCookie(
    id: number,
    patch: Partial<Booking>,
    cookie: string,
  ): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      headers: {
        ...jsonHeaders,
        Cookie: cookie,
      },
      data: patch,
      timeout: this.timeout,
    });
  }

  /**
   * PATCH with Authorization: Bearer.
   * The token from POST /auth is a cookie value. Sending it as a Bearer token is refused.
   */
  partialUpdateBookingWithBearer(
    id: number,
    patch: Partial<Booking>,
    token: string,
  ): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      headers: {
        ...jsonHeaders,
        Authorization: `Bearer ${token}`,
      },
      data: patch,
      timeout: this.timeout,
    });
  }

  /**
   * PATCH with no Cookie header.
   * Omitting the token is a different request from sending a wrong one.
   */
  partialUpdateBookingWithoutToken(id: number, patch: Partial<Booking>): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      headers: jsonHeaders,
      data: patch,
      timeout: this.timeout,
    });
  }

  deleteBooking(id: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, {
      headers: this.withToken(token),
      timeout: this.timeout,
    });
  }

  /** DELETE with no Cookie header. */
  deleteBookingWithoutToken(id: number): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, {
      headers: { Accept: 'application/json' },
      timeout: this.timeout,
    });
  }
}
