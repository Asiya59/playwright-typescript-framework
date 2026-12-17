import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// Restful Booker runs each stay date through JavaScript's Date, then stores
// the UTC year, month, and day. A time and a zone offset collapse to that UTC
// day. A date written without leading zeroes is padded. Impossible days and
// February 29 are covered in other specs. These three values are real dates.
const stays = [
  {
    label: 'a UTC time keeps that calendar day',
    sent: { checkin: '2031-06-01T23:30:00.000Z', checkout: '2031-06-08T00:30:00.000Z' },
    stored: { checkin: '2031-06-01', checkout: '2031-06-08' },
  },
  {
    label: 'midnight with an offset is stored as the UTC day',
    sent: { checkin: '2031-01-05T00:00:00+02:00', checkout: '2031-01-05T00:00:00-02:00' },
    stored: { checkin: '2031-01-04', checkout: '2031-01-05' },
  },
  {
    label: 'a date without leading zeroes is padded',
    sent: { checkin: '2031-1-5', checkout: '2031-1-9' },
    stored: { checkin: '2031-01-05', checkout: '2031-01-09' },
  },
] as const;

test.describe('booking date clock', { tag: ['@api', '@regression'] }, () => {
  test('stores a datetime as its UTC day and pads a short date', async ({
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
