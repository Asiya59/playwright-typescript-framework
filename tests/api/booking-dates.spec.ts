import type { APIResponse } from '@playwright/test';
import { bookingIdListSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { buildBooking } from '../../src/data/bookingBuilder';
import { expect, test } from '../../src/fixtures/test';

// Far enough ahead that the public demo data does not already occupy the window.
const checkin = '2088-04-16';
const checkout = '2088-04-19';

async function bookingIds(response: APIResponse): Promise<number[]> {
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  const rows = parseAs(bookingIdListSchema, await readJson(response));
  return rows.map((row) => row.bookingid);
}

test.describe('booking dates', { tag: ['@api', '@regression'] }, () => {
  test('finds a booking only when the stay sits strictly inside the date window', async ({
    apiClient,
    authToken,
  }) => {
    const input = buildBooking({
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
      await test.step('a window that surrounds the stay returns this booking', async () => {
        // The day before check-in through the day after check-out.
        const ids = await bookingIds(
          await apiClient.findBookingsByDate('2088-04-15', '2088-04-20'),
        );
        expect(ids).toContain(created.bookingid);
      });

      await test.step('the same dates as the stay do not match', async () => {
        // Restful Booker uses strict bounds: check-in must be after the query
        // check-in, and check-out must be before the query check-out.
        const ids = await bookingIds(await apiClient.findBookingsByDate(checkin, checkout));
        expect(ids).not.toContain(created.bookingid);
      });

      await test.step('a window entirely before the stay does not match', async () => {
        const ids = await bookingIds(
          await apiClient.findBookingsByDate('2088-03-01', '2088-03-20'),
        );
        expect(ids).not.toContain(created.bookingid);
      });
    } finally {
      await apiClient.deleteBooking(created.bookingid, authToken);
    }
  });
});
