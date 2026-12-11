import { z } from 'zod';
import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// Restful Booker runs each stay date through JavaScript's Date, then formats
// the UTC year, month, and day. April and June have 30 days, so the 31st
// rolls into the next month. A value Date cannot parse is formatted from NaN:
// ("0" + NaN).slice(-4) is "0NaN", and the month and day slices are "aN".
// The shared booking schema only allows yyyy-mm-dd, so this file widens the
// date strings and then checks the exact stored text.
const looseDateBookingSchema = bookingSchema.extend({
  bookingdates: z.object({
    checkin: z.string(),
    checkout: z.string(),
  }),
});

const looseCreateSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: looseDateBookingSchema,
});

const stays = [
  {
    label: 'April 31 and June 31 roll into the next month',
    sent: { checkin: '2091-04-31', checkout: '2091-06-31' },
    stored: { checkin: '2091-05-01', checkout: '2091-07-01' },
  },
  {
    label: 'text and month 13 are stored as 0NaN-aN-aN',
    sent: { checkin: 'not-a-date', checkout: '2091-13-40' },
    stored: { checkin: '0NaN-aN-aN', checkout: '0NaN-aN-aN' },
  },
] as const;

test.describe('booking date values', { tag: ['@api', '@regression'] }, () => {
  test('rolls an impossible day forward and stores an unparseable date as 0NaN-aN-aN', async ({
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
        const created = parseAs(looseCreateSchema, await readJson(createdResponse));

        try {
          expect(created.booking).toEqual(expected);

          const fetched = await apiClient.getBooking(created.bookingid);
          expect(fetched.status()).toBe(200);
          expect(fetched.headers()['content-type']).toContain('application/json');
          expect(parseAs(looseDateBookingSchema, await readJson(fetched))).toEqual(expected);
        } finally {
          await apiClient.deleteBooking(created.bookingid, authToken);
        }
      });
    }
  });
});
