import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// Restful Booker runs each stay date through JavaScript's Date, then formats
// the UTC year, month, and day. 2096 is a leap year, so February 29 is real.
// 2023 is not, and 2100 is not either (divisible by 100, but not by 400).
// Those two roll forward to March 1. April 31 is a different case: that day
// is impossible every year.
const stays = [
  {
    label: 'February 29, 2096 stays on that day',
    sent: { checkin: '2096-02-29', checkout: '2096-03-01' },
    stored: { checkin: '2096-02-29', checkout: '2096-03-01' },
  },
  {
    label: 'February 29, 2023 rolls to March 1',
    sent: { checkin: '2023-02-29', checkout: '2023-03-02' },
    stored: { checkin: '2023-03-01', checkout: '2023-03-02' },
  },
  {
    label: 'February 29, 2100 rolls to March 1',
    sent: { checkin: '2100-02-29', checkout: '2100-03-02' },
    stored: { checkin: '2100-03-01', checkout: '2100-03-02' },
  },
] as const;

test.describe('booking leap day', { tag: ['@api', '@regression'] }, () => {
  test('keeps February 29 in a leap year and rolls it forward otherwise', async ({
    apiClient,
    authToken,
  }) => {
    for (const stay of stays) {
      await test.step(stay.label, async () => {
        const input = buildBooking({ bookingdates: { ...stay.sent } });
        const expected = { ...input, bookingdates: { ...stay.stored } };

        const createdResponse = await apiClient.createBooking(input);
        expect(createdResponse.status()).toBe(200);
        expect(createdResponse.headers()['content-type']).toContain('application/json');
        const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

        try {
          expect(created.booking).toEqual(expected);

          const fetched = await apiClient.getBooking(created.bookingid);
          expect(fetched.status()).toBe(200);
          expect(fetched.headers()['content-type']).toContain('application/json');
          expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(expected);
        } finally {
          await apiClient.deleteBooking(created.bookingid, authToken);
        }
      });
    }
  });
});
