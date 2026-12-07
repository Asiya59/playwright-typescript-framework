import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The date-filter test searches a stay that ends after it starts.
// These two do not. The API stores the strings and does not check the order.
const stays = [
  {
    label: 'checkout before checkin',
    checkin: '2099-11-20',
    checkout: '2099-11-10',
  },
  {
    label: 'checkout on the checkin day',
    checkin: '2099-12-01',
    checkout: '2099-12-01',
  },
] as const;

test.describe('booking date order', { tag: ['@api', '@regression'] }, () => {
  test('stores a stay when checkout is not after checkin', async ({ apiClient, authToken }) => {
    for (const stay of stays) {
      await test.step(stay.label, async () => {
        const input = buildBooking({
          bookingdates: { checkin: stay.checkin, checkout: stay.checkout },
        });
        const createdResponse = await apiClient.createBooking(input);

        expect(createdResponse.status()).toBe(200);
        expect(createdResponse.headers()['content-type']).toContain('application/json');
        const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

        try {
          expect(created.booking.bookingdates).toEqual(input.bookingdates);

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
