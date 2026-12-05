import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking needs', { tag: ['@api', '@regression'] }, () => {
  test('stores a booking with no additional needs, then adds them', async ({
    apiClient,
    authToken,
  }) => {
    const full = buildBooking();
    // additionalneeds is optional. Leaving it off is a different request from sending "".
    const input = {
      firstname: full.firstname,
      lastname: full.lastname,
      totalprice: full.totalprice,
      depositpaid: full.depositpaid,
      bookingdates: full.bookingdates,
    };

    const createdResponse = await apiClient.createBooking(input);
    expect(createdResponse.status()).toBe(200);
    expect(createdResponse.headers()['content-type']).toContain('application/json');
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      await test.step('the created booking has no additional needs', async () => {
        expect(created.booking.additionalneeds).toBeUndefined();
        expect(created.booking).toEqual(input);

        const fetched = await apiClient.getBooking(created.bookingid);
        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json');
        const stored = parseAs(bookingSchema, await readJson(fetched));
        expect(stored.additionalneeds).toBeUndefined();
        expect(stored).toEqual(input);
      });

      await test.step('PATCH can add the field without changing the rest', async () => {
        const updated = await apiClient.partialUpdateBooking(
          created.bookingid,
          { additionalneeds: 'Late checkout' },
          authToken,
        );

        expect(updated.status()).toBe(200);
        expect(updated.headers()['content-type']).toContain('application/json');
        const patched = parseAs(bookingSchema, await readJson(updated));
        expect(patched).toEqual({ ...input, additionalneeds: 'Late checkout' });

        const fetched = await apiClient.getBooking(created.bookingid);
        expect(fetched.status()).toBe(200);
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual({
          ...input,
          additionalneeds: 'Late checkout',
        });
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
