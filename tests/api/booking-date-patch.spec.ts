import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The firstname PATCH and the additional-needs PATCH leave the stay alone.
// This one changes only the dates. A stay that omits checkout is not a 400:
// the server formats a missing day, and that broken value is what gets stored.
const originalStay = { checkin: '2095-03-01', checkout: '2095-03-04' };
const replacedStay = { checkin: '2095-04-10', checkout: '2095-04-12' };
const checkinOnly = '2095-05-20';
const brokenCheckout = '0NaN-aN-aN';

test.describe('booking date patch', { tag: ['@api', '@regression'] }, () => {
  test('replaces the stay dates and stores a broken checkout when one date is missing', async ({
    apiClient,
    authToken,
  }) => {
    const input = buildBooking({ bookingdates: originalStay });
    const createdResponse = await apiClient.createBooking(input);

    expect(createdResponse.status()).toBe(200);
    expect(createdResponse.headers()['content-type']).toContain('application/json');
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      await test.step('PATCH of both dates leaves the guest, the price, and the needs', async () => {
        const updated = await apiClient.partialUpdateBooking(
          created.bookingid,
          { bookingdates: replacedStay },
          authToken,
        );

        expect(updated.status()).toBe(200);
        expect(updated.headers()['content-type']).toContain('application/json');
        const patched = parseAs(bookingSchema, await readJson(updated));
        expect(patched).toEqual({ ...input, bookingdates: replacedStay });

        const fetched = await apiClient.getBooking(created.bookingid);
        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual({
          ...input,
          bookingdates: replacedStay,
        });
      });

      await test.step('a date object with no checkout is stored, not rejected', async () => {
        const updated = await apiClient.patchBookingBody(
          created.bookingid,
          { bookingdates: { checkin: checkinOnly } },
          authToken,
        );

        const stored = {
          ...input,
          bookingdates: { checkin: checkinOnly, checkout: brokenCheckout },
        };

        expect(updated.status()).toBe(200);
        expect(updated.headers()['content-type']).toContain('application/json');
        expect(await readJson(updated)).toEqual(stored);

        const fetched = await apiClient.getBooking(created.bookingid);
        expect(fetched.status()).toBe(200);
        expect(fetched.headers()['content-type']).toContain('application/json');
        expect(await readJson(fetched)).toEqual(stored);
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
