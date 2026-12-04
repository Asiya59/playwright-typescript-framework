import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The boundary-price test sends whole numbers: 0, 1, and 999999.
// These are not whole numbers. The API keeps a totalprice as an integer
// by truncating toward zero, and it coerces a numeric string the same way.
const fractionalPrices = [
  { sent: 10.9, stored: 10 },
  { sent: -1.9, stored: -1 },
] as const;

test.describe('booking price format', { tag: ['@api', '@regression'] }, () => {
  test('stores a fractional or numeric-string total price as a truncated whole number', async ({
    apiClient,
    authToken,
  }) => {
    for (const { sent, stored } of fractionalPrices) {
      await test.step(`totalprice ${sent} is stored as ${stored}`, async () => {
        const input = buildBooking({ totalprice: sent });
        const createdResponse = await apiClient.createBooking(input);

        expect(createdResponse.status()).toBe(200);
        expect(createdResponse.headers()['content-type']).toContain('application/json');
        const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

        try {
          expect(created.booking.totalprice).toBe(stored);

          const fetched = await apiClient.getBooking(created.bookingid);
          expect(fetched.status()).toBe(200);
          expect(fetched.headers()['content-type']).toContain('application/json');
          expect(parseAs(bookingSchema, await readJson(fetched))).toEqual({
            ...input,
            totalprice: stored,
          });
        } finally {
          await apiClient.deleteBooking(created.bookingid, authToken);
        }
      });
    }

    await test.step('a numeric string is coerced and then truncated', async () => {
      const input = buildBooking();
      const createdResponse = await apiClient.postBookingBody({
        ...input,
        totalprice: '19.8',
      });

      expect(createdResponse.status()).toBe(200);
      expect(createdResponse.headers()['content-type']).toContain('application/json');
      const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

      try {
        expect(created.booking.totalprice).toBe(19);

        const fetched = await apiClient.getBooking(created.bookingid);
        expect(fetched.status()).toBe(200);
        expect(parseAs(bookingSchema, await readJson(fetched))).toEqual({
          ...input,
          totalprice: 19,
        });
      } finally {
        await apiClient.deleteBooking(created.bookingid, authToken);
      }
    });
  });
});
