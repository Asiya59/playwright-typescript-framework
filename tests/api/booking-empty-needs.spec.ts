import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking empty needs', { tag: ['@api', '@regression'] }, () => {
  test('stores an empty additional needs string', async ({ apiClient, authToken }) => {
    const full = buildBooking();
    // Sending "" is a different request from leaving additionalneeds off.
    // The omitted field is absent. This one is stored as an empty string.
    const input = {
      ...full,
      additionalneeds: '',
    };

    const createdResponse = await apiClient.createBooking(input);
    expect(createdResponse.status()).toBe(200);
    expect(createdResponse.headers()['content-type']).toContain('application/json');
    const created = parseAs(createBookingResponseSchema, await readJson(createdResponse));
    test.info().annotations.push({
      type: 'booking id',
      description: String(created.bookingid),
    });

    try {
      expect(created.booking.additionalneeds).toBe('');
      expect(created.booking).toEqual(input);

      const fetched = await apiClient.getBooking(created.bookingid);
      expect(fetched.status()).toBe(200);
      expect(fetched.headers()['content-type']).toContain('application/json');
      const stored = parseAs(bookingSchema, await readJson(fetched));
      expect(stored.additionalneeds).toBe('');
      expect(stored).toEqual(input);
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
