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

test.describe('booking delete pair', { tag: ['@api', '@regression'] }, () => {
  test('deletes one of two bookings and leaves the other', async ({ apiClient, authToken }) => {
    // A unique suffix keeps these guests off other bookings on the public API.
    const suffix = faker.string.alphanumeric(10);
    const kept = buildBooking({
      firstname: `Keep${suffix}`,
      lastname: `Guest${suffix}`,
    });
    const dropped = buildBooking({
      firstname: `Drop${suffix}`,
      lastname: `Other${suffix}`,
    });
    const createdIds: number[] = [];

    try {
      const keptResponse = await apiClient.createBooking(kept);
      expect(keptResponse.status()).toBe(200);
      expect(keptResponse.headers()['content-type']).toContain('application/json');
      const keptCreated = parseAs(createBookingResponseSchema, await readJson(keptResponse));
      createdIds.push(keptCreated.bookingid);
      expect(keptCreated.booking).toEqual(kept);

      const droppedResponse = await apiClient.createBooking(dropped);
      expect(droppedResponse.status()).toBe(200);
      expect(droppedResponse.headers()['content-type']).toContain('application/json');
      const droppedCreated = parseAs(createBookingResponseSchema, await readJson(droppedResponse));
      createdIds.push(droppedCreated.bookingid);
      expect(droppedCreated.booking).toEqual(dropped);
      expect(droppedCreated.bookingid).not.toBe(keptCreated.bookingid);

      test.info().annotations.push({
        type: 'booking id',
        description: createdIds.join(', '),
      });

      await test.step('each guest is found by the name that was stored', async () => {
        const keptSearch = await apiClient.getBookingIds({
          firstname: kept.firstname,
          lastname: kept.lastname,
        });
        expect(keptSearch.status()).toBe(200);
        expect(keptSearch.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingIdListSchema, await readJson(keptSearch))).toEqual([
          { bookingid: keptCreated.bookingid },
        ]);

        const droppedSearch = await apiClient.getBookingIds({
          firstname: dropped.firstname,
          lastname: dropped.lastname,
        });
        expect(droppedSearch.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(droppedSearch))).toEqual([
          { bookingid: droppedCreated.bookingid },
        ]);
      });

      await test.step('deleting the second booking does not remove the first', async () => {
        const deleted = await apiClient.deleteBooking(droppedCreated.bookingid, authToken);
        // Delete returns 201 and the plain text "Created".
        expect(deleted.status()).toBe(201);
        expect(deleted.headers()['content-type']).toContain('text/plain');
        expect(await deleted.text()).toBe('Created');

        const missing = await apiClient.getBooking(droppedCreated.bookingid);
        expect(missing.status()).toBe(404);
        expect(missing.headers()['content-type']).toContain('text/plain');
        expect(await missing.text()).toBe('Not Found');

        const stillThere = await apiClient.getBooking(keptCreated.bookingid);
        expect(stillThere.status()).toBe(200);
        expect(stillThere.headers()['content-type']).toContain('application/json');
        expect(parseAs(bookingSchema, await readJson(stillThere))).toEqual(kept);
      });

      await test.step('the deleted id is refused, and only the first guest is searchable', async () => {
        // GET of a missing id is 404. DELETE of that same id is 405.
        // A never-created id is covered elsewhere. This id existed a moment ago.
        const again = await apiClient.deleteBooking(droppedCreated.bookingid, authToken);
        expect(again.status()).toBe(405);
        expect(again.headers()['content-type']).toContain('text/plain');
        expect(await again.text()).toBe('Method Not Allowed');

        const keptSearch = await apiClient.getBookingIds({
          firstname: kept.firstname,
          lastname: kept.lastname,
        });
        expect(keptSearch.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(keptSearch))).toEqual([
          { bookingid: keptCreated.bookingid },
        ]);

        const droppedSearch = await apiClient.getBookingIds({
          firstname: dropped.firstname,
          lastname: dropped.lastname,
        });
        expect(droppedSearch.status()).toBe(200);
        expect(parseAs(bookingIdListSchema, await readJson(droppedSearch))).toEqual([]);
      });
    } finally {
      for (const id of createdIds) {
        await apiClient.deleteBooking(id, authToken);
      }
    }
  });
});
