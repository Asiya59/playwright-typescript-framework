import type { APIResponse } from '@playwright/test';
import { bookingIdListSchema, createBookingResponseSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { buildBooking } from '../../src/data/bookingBuilder';
import { expect, test } from '../../src/fixtures/test';

// Far enough ahead that a check-in filter stays small. A checkout filter still
// matches every earlier stay on the public API, so the steps below look for
// these two ids and do not require the list to equal them.
const earlyStay = { checkin: '2124-11-10', checkout: '2124-11-12' };
const lateStay = { checkin: '2124-11-20', checkout: '2124-11-25' };

async function bookingIds(response: APIResponse): Promise<number[]> {
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  const rows = parseAs(bookingIdListSchema, await readJson(response));
  return rows.map((row) => row.bookingid);
}

test.describe('booking one-sided dates', { tag: ['@api', '@regression'] }, () => {
  test('matches one date with a different rule for check-in than check-out', async ({
    apiClient,
    authToken,
  }) => {
    const earlyResponse = await apiClient.createBooking(buildBooking({ bookingdates: earlyStay }));
    expect(earlyResponse.status()).toBe(200);
    const early = parseAs(createBookingResponseSchema, await readJson(earlyResponse));

    const lateResponse = await apiClient.createBooking(buildBooking({ bookingdates: lateStay }));
    expect(lateResponse.status()).toBe(200);
    const late = parseAs(createBookingResponseSchema, await readJson(lateResponse));

    try {
      await test.step('a check-in the day before the earlier stay returns both', async () => {
        const ids = await bookingIds(await apiClient.getBookingIds({ checkin: '2124-11-09' }));

        expect(ids).toContain(early.bookingid);
        expect(ids).toContain(late.bookingid);
      });

      await test.step('a check-in equal to the earlier stay returns only the later one', async () => {
        // Check-in alone is strict: the stay must start after the query date.
        // Checkout is not considered. A pair of dates is a different rule.
        const ids = await bookingIds(await apiClient.getBookingIds({ checkin: earlyStay.checkin }));

        expect(ids).not.toContain(early.bookingid);
        expect(ids).toContain(late.bookingid);
      });

      await test.step('a check-in equal to the later stay returns neither', async () => {
        const ids = await bookingIds(await apiClient.getBookingIds({ checkin: lateStay.checkin }));

        expect(ids).not.toContain(early.bookingid);
        expect(ids).not.toContain(late.bookingid);
      });

      await test.step('a checkout equal to the earlier stay returns only that stay', async () => {
        // Checkout alone is inclusive: the stay may end on the query date.
        // It does not have to end before it, which is what a date pair requires.
        const ids = await bookingIds(
          await apiClient.getBookingIds({ checkout: earlyStay.checkout }),
        );

        expect(ids).toContain(early.bookingid);
        expect(ids).not.toContain(late.bookingid);
      });

      await test.step('a checkout equal to the later stay returns both', async () => {
        const ids = await bookingIds(
          await apiClient.getBookingIds({ checkout: lateStay.checkout }),
        );

        expect(ids).toContain(early.bookingid);
        expect(ids).toContain(late.bookingid);
      });
    } finally {
      await apiClient.deleteBooking(early.bookingid, authToken);
      await apiClient.deleteBooking(late.bookingid, authToken);
    }
  });
});
