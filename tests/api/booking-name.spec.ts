import { faker } from '@faker-js/faker';
import { buildBooking } from '../../src/data/bookingBuilder';
import {
  bookingIdListSchema,
  bookingSchema,
  createBookingResponseSchema,
  parseAs,
} from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// The mark is the point. A suffix keeps the pair off other bookings on the public API.
// Dropping the apostrophe or the accent is a different name, not a fuzzy match.
const markedGuests = [
  {
    label: 'a hyphen and an apostrophe',
    firstname: 'Anne-Marie',
    lastname: "O'Neil",
    plainLastname: 'ONeil',
  },
  {
    label: 'accented letters',
    firstname: 'Renée',
    lastname: 'García',
    plainLastname: 'Garcia',
  },
] as const;

test.describe('booking name characters', { tag: ['@api', '@regression'] }, () => {
  test('stores punctuation and accents in a guest name and matches them exactly', async ({
    apiClient,
    authToken,
  }) => {
    const suffix = faker.string.alphanumeric(10);

    for (const guest of markedGuests) {
      await test.step(guest.label, async () => {
        const input = buildBooking({
          firstname: `${guest.firstname}${suffix}`,
          lastname: `${guest.lastname}${suffix}`,
        });

        const createdResponse = await apiClient.createBooking(input);
        expect(createdResponse.status()).toBe(200);
        expect(createdResponse.headers()['content-type']).toContain('application/json');
        const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
        test.info().annotations.push({
          type: 'booking id',
          description: String(created.bookingid),
        });

        try {
          expect(created.booking).toEqual(input);

          const fetched = await apiClient.getBooking(created.bookingid);
          expect(fetched.status()).toBe(200);
          expect(fetched.headers()['content-type']).toContain('application/json');
          expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(input);

          const exact = await apiClient.getBookingIds({
            firstname: input.firstname,
            lastname: input.lastname,
          });
          expect(exact.status()).toBe(200);
          expect(exact.headers()['content-type']).toContain('application/json');
          expect(parseAs(bookingIdListSchema, await readJson(exact))).toEqual([
            { bookingid: created.bookingid },
          ]);

          const plain = await apiClient.getBookingIds({
            firstname: input.firstname,
            lastname: `${guest.plainLastname}${suffix}`,
          });
          expect(plain.status()).toBe(200);
          expect(parseAs(bookingIdListSchema, await readJson(plain))).toEqual([]);
        } finally {
          await apiClient.deleteBooking(created.bookingid, authToken);
        }
      });
    }
  });
});
