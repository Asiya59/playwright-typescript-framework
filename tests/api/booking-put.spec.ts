import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking update', { tag: ['@api', '@regression'] }, () => {
  test('rejects a full update that is missing booking fields', async ({
    apiClient,
    authToken,
    booking,
  }) => {
    // PUT replaces the whole booking. A single field is not a booking.
    // PATCH is the call that is allowed to send one field.
    const updated = await apiClient.replaceBookingBody(
      booking.id,
      { firstname: 'OnlyAName' },
      authToken,
    );

    expect(updated.status()).toBe(400);
    expect(updated.headers()['content-type']).toContain('text/plain');
    expect(await updated.text()).toBe('Bad Request');

    const fetched = await apiClient.getBooking(booking.id);
    expect(fetched.status()).toBe(200);
    expect(fetched.headers()['content-type']).toContain('application/json');
    expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
  });
});
