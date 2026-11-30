import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('bookings', { tag: ['@api', '@regression'] }, () => {
  test('creates a booking', { tag: '@smoke' }, async ({ apiClient, authToken }) => {
    const input = buildBooking();
    const response = await apiClient.createBooking(input);

    // Restful Booker uses 200 for create, not 201.
    expect(response.status()).toBe(200);
    const body = parseAs(createBookingResponseSchema, await readJson(response));

    try {
      expect(body.booking).toEqual(input);
    } finally {
      await apiClient.deleteBooking(body.bookingid, authToken);
    }
  });

  test('returns the booking that was created', async ({ apiClient, booking }) => {
    const response = await apiClient.getBooking(booking.id);

    expect(response.status()).toBe(200);
    const body = parseAs(bookingSchema, await readJson(response));
    expect(body).toEqual(booking.input);
  });

  test('replaces a booking with PUT', async ({ apiClient, authToken, booking }) => {
    const replacement = buildBooking();
    const updated = await apiClient.updateBooking(booking.id, replacement, authToken);

    expect(updated.status()).toBe(200);
    expect(parseAs(bookingSchema, await readJson(updated))).toEqual(replacement);

    const fetched = await apiClient.getBooking(booking.id);
    expect(fetched.status()).toBe(200);
    expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(replacement);
  });

  test('changes only the fields sent with PATCH', async ({ apiClient, authToken, booking }) => {
    const updated = await apiClient.partialUpdateBooking(
      booking.id,
      { firstname: 'UpdatedOnly' },
      authToken,
    );

    expect(updated.status()).toBe(200);

    const fetched = await apiClient.getBooking(booking.id);
    expect(fetched.status()).toBe(200);
    const body = parseAs(bookingSchema, await readJson(fetched));
    expect(body.firstname).toBe('UpdatedOnly');
    expect(body.lastname).toBe(booking.input.lastname);
    expect(body.totalprice).toBe(booking.input.totalprice);
    expect(body.depositpaid).toBe(booking.input.depositpaid);
    expect(body.bookingdates).toEqual(booking.input.bookingdates);
  });

  test('deletes a booking', async ({ apiClient, authToken }) => {
    const createdResponse = await apiClient.createBooking(buildBooking());
    expect(createdResponse.status()).toBe(200);
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

    const deleted = await apiClient.deleteBooking(created.bookingid, authToken);
    // Delete returns 201 and the plain text "Created".
    expect(deleted.status()).toBe(201);
    expect(await deleted.text()).toBe('Created');

    const fetched = await apiClient.getBooking(created.bookingid);
    expect(fetched.status()).toBe(404);
    expect(await fetched.text()).toBe('Not Found');
  });

  test('rejects an update when the token is wrong', async ({ apiClient, booking }) => {
    const updated = await apiClient.updateBooking(booking.id, buildBooking(), 'not-a-real-token');

    expect(updated.status()).toBe(403);
    expect(await updated.text()).toBe('Forbidden');

    const fetched = await apiClient.getBooking(booking.id);
    expect(fetched.status()).toBe(200);
    expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
  });

  test('returns 404 for a booking that does not exist', async ({ apiClient }) => {
    const response = await apiClient.getBooking(999_999_999);

    expect(response.status()).toBe(404);
    expect(await response.text()).toBe('Not Found');
  });
});
