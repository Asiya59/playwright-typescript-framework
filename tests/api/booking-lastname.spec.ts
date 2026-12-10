import { faker } from '@faker-js/faker';
import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingIdListSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking lastname search', { tag: ['@api', '@regression'] }, () => {
  test('returns every guest who shares a last name, and not a swapped pair', async ({
    apiClient,
    authToken,
  }) => {
    // Two guests, one last name. A unique suffix keeps this off other public bookings.
    const suffix = faker.string.alphanumeric(10);
    const lastname = `Shared${suffix}`;
    const ada = buildBooking({ firstname: `Ada${suffix}`, lastname });
    const bea = buildBooking({ firstname: `Bea${suffix}`, lastname });

    const adaResponse = await apiClient.createBooking(ada);
    expect(adaResponse.status()).toBe(200);
    const adaCreated = parseAs(createBookingResponseSchema, await readJson(adaResponse));

    const beaResponse = await apiClient.createBooking(bea);
    expect(beaResponse.status()).toBe(200);
    const beaCreated = parseAs(createBookingResponseSchema, await readJson(beaResponse));

    const createdIds = [adaCreated.bookingid, beaCreated.bookingid].sort(
      (left, right) => left - right,
    );

    try {
      await test.step('lastname alone returns both booking ids', async () => {
        const response = await apiClient.getBookingIds({ lastname });

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('application/json');
        const ids = parseAs(bookingIdListSchema, await readJson(response))
          .map((entry) => entry.bookingid)
          .sort((left, right) => left - right);
        expect(ids).toEqual(createdIds);
      });

      await test.step('one first name plus that last name returns only that guest', async () => {
        const response = await apiClient.getBookingIds({
          firstname: ada.firstname,
          lastname,
        });

        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('application/json');
        const ids = parseAs(bookingIdListSchema, await readJson(response));
        expect(ids).toEqual([{ bookingid: adaCreated.bookingid }]);
      });

      await test.step('that first name with a different last name returns an empty list', async () => {
        const response = await apiClient.getBookingIds({
          firstname: ada.firstname,
          lastname: `${lastname}x`,
        });

        expect(response.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(response))).toEqual([]);
      });
    } finally {
      await apiClient.deleteBooking(adaCreated.bookingid, authToken);
      await apiClient.deleteBooking(beaCreated.bookingid, authToken);
    }
  });
});
