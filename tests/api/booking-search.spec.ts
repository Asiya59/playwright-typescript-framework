import { faker } from '@faker-js/faker';
import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingIdListSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking search', { tag: ['@api', '@regression'] }, () => {
  test('finds a booking only when the guest name matches exactly', async ({
    apiClient,
    authToken,
  }) => {
    // A unique mixed-case name so this test does not collide with other bookings
    // on the public API, and so the lowercase step is a real mismatch.
    const suffix = faker.string.alphanumeric(10);
    const input = buildBooking({
      firstname: `Filter${suffix}`,
      lastname: `Guest${suffix}`,
    });

    const createdResponse = await apiClient.createBooking(input);
    expect(createdResponse.status()).toBe(200);
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));

    try {
      await test.step('exact first and last name returns this booking id', async () => {
        const response = await apiClient.getBookingIds({
          firstname: input.firstname,
          lastname: input.lastname,
        });

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('application/json');
        const ids = parseAs(bookingIdListSchema, await readJson(response));
        expect(ids).toEqual([{ bookingid: created.bookingid }]);
      });

      await test.step('firstname alone still finds it when the name is unique', async () => {
        const response = await apiClient.getBookingIds({ firstname: input.firstname });

        expect(response.status()).toBe(200);
        const ids = parseAs(bookingIdListSchema, await readJson(response));
        expect(ids).toEqual([{ bookingid: created.bookingid }]);
      });

      await test.step('a longer name returns an empty list', async () => {
        const response = await apiClient.getBookingIds({
          firstname: `${input.firstname}x`,
          lastname: input.lastname,
        });

        expect(response.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(response))).toEqual([]);
      });

      await test.step('the same letters in a different case return an empty list', async () => {
        const response = await apiClient.getBookingIds({
          firstname: input.firstname.toLowerCase(),
          lastname: input.lastname.toLowerCase(),
        });

        expect(response.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(response))).toEqual([]);
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
