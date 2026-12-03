import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The builder normally picks a price from 50 to 500.
// These three sit on the edges that range never hits.
const boundaryPrices = [0, 1, 999_999] as const;

test.describe('booking price', { tag: ['@api', '@regression'] }, () => {
  test('stores a total price at the lower and upper boundaries', async ({
    apiClient,
    authToken,
  }) => {
    for (const totalprice of boundaryPrices) {
      await test.step(`totalprice ${totalprice} is stored as a number`, async () => {
        const input = buildBooking({ totalprice });
        const createdResponse = await apiClient.createBooking(input);

        // Create is 200, and the body is JSON even for a zero price.
        expect(createdResponse.status()).toBe(200);
        expect(createdResponse.headers()['content-type']).toContain('application/json');
        const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

        try {
          expect(created.booking.totalprice).toBe(totalprice);

          const fetched = await apiClient.getBooking(created.bookingid);
          expect(fetched.status()).toBe(200);
          expect(fetched.headers()['content-type']).toContain('application/json');
          expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(input);
        } finally {
          await apiClient.deleteBooking(created.bookingid, authToken);
        }
      });
    }
  });
});
