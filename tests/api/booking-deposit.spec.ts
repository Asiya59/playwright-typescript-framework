import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The price-format test truncates totalprice. depositpaid is a different rule:
// the server keeps JavaScript truthiness, so the string "false" is stored as true.
const depositCases = [
  { sent: false, stored: false },
  { sent: 'false', stored: true },
  { sent: '', stored: false },
  { sent: 0, stored: false },
  { sent: 1, stored: true },
] as const;

test.describe('booking deposit', { tag: ['@api', '@regression'] }, () => {
  test('stores depositpaid by truthiness, not by parsing a boolean', async ({
    apiClient,
    authToken,
  }) => {
    for (const { sent, stored } of depositCases) {
      await test.step(`depositpaid ${JSON.stringify(sent)} is stored as ${stored}`, async () => {
        const input = buildBooking();
        const createdResponse = await apiClient.postBookingBody({
          ...input,
          depositpaid: sent,
        });

        expect(createdResponse.status()).toBe(200);
        expect(createdResponse.headers()['content-type']).toContain('application/json');
        const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

        try {
          expect(created.booking.depositpaid).toBe(stored);

          const fetched = await apiClient.getBooking(created.bookingid);
          expect(fetched.status()).toBe(200);
          expect(fetched.headers()['content-type']).toContain('application/json');
          expect(parseAs(bookingSchema, await readJson(fetched))).toEqual({
            ...input,
            depositpaid: stored,
          });
        } finally {
          await apiClient.deleteBooking(created.bookingid, authToken);
        }
      });
    }
  });
});
