import { faker } from '@faker-js/faker';
import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingIdListSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

// Far enough ahead that the public demo data does not already occupy the window.
// These are real calendar days, so the API stores them unchanged.
const checkin = '2094-08-16';
const checkout = '2094-08-19';
const aroundTheStay = { checkin: '2094-08-15', checkout: '2094-08-20' };

test.describe('booking name and date', { tag: ['@api', '@regression'] }, () => {
  test('finds a booking only when the name and the date window both match', async ({
    apiClient,
    authToken,
  }) => {
    // A unique name so a date window that also matches other guests still
    // returns this booking alone, and so the longer-name step is a real miss.
    const suffix = faker.string.alphanumeric(10);
    const input = buildBooking({
      firstname: `Both${suffix}`,
      lastname: `Stay${suffix}`,
      bookingdates: { checkin, checkout },
    });

    const createdResponse = await apiClient.createBooking(input);
    expect(createdResponse.status()).toBe(200);
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      await test.step('the name plus a window around the stay returns this id', async () => {
        const response = await apiClient.getBookingIds({
          firstname: input.firstname,
          lastname: input.lastname,
          ...aroundTheStay,
        });

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('application/json');
        const ids = parseAs(bookingIdListSchema, await readJson(response));
        expect(ids).toEqual([{ bookingid: created.bookingid }]);
      });

      await test.step('the same name with the stay dates themselves does not match', async () => {
        // Restful Booker uses strict bounds: check-in must be after the query
        // check-in, and check-out must be before the query check-out.
        const response = await apiClient.getBookingIds({
          firstname: input.firstname,
          lastname: input.lastname,
          checkin,
          checkout,
        });

        expect(response.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(response))).toEqual([]);
      });

      await test.step('that window with a longer first name does not match', async () => {
        const response = await apiClient.getBookingIds({
          firstname: `${input.firstname}x`,
          lastname: input.lastname,
          ...aroundTheStay,
        });

        expect(response.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(response))).toEqual([]);
      });

      await test.step('the name with a window in another month does not match', async () => {
        const response = await apiClient.getBookingIds({
          firstname: input.firstname,
          lastname: input.lastname,
          checkin: '2094-07-01',
          checkout: '2094-07-20',
        });

        expect(response.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(response))).toEqual([]);
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
