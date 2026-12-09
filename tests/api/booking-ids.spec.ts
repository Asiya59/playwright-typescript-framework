import { bookingIdListSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

test.describe('booking id list', { tag: ['@api', '@regression'] }, () => {
  test('includes a new booking in the unfiltered id list', async ({ apiClient, booking }) => {
    // No first name, last name, or dates. Name search and date search are other tests.
    const response = await apiClient.getBookingIds();

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    const ids = parseAs(bookingIdListSchema, await readJson(response));
    // The public service already holds other guests, so this is not a one-id filter.
    expect(ids.length).toBeGreaterThan(1);
    expect(ids).toContainEqual({ bookingid: booking.id });
  });
});
