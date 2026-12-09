import { env } from '../../src/config/env';
import { buildBooking } from '../../src/data/bookingBuilder';
import { bookingSchema, parseAs } from '../../src/api/schemas';
import { readJson } from '../../src/api/readJson';
import { expect, test } from '../../src/fixtures/test';

const replacement = buildBooking({
  firstname: 'Replaced',
  lastname: 'ByBasic',
  totalprice: 333,
  depositpaid: false,
  additionalneeds: 'Late checkout',
  bookingdates: { checkin: '2099-03-01', checkout: '2099-03-04' },
});

test.describe('booking basic put', { tag: ['@api', '@regression'] }, () => {
  test('accepts HTTP Basic for a full update and rejects a wrong password', async ({
    apiClient,
    booking,
  }) => {
    await test.step('a wrong basic password is forbidden', async () => {
      const updated = await apiClient.updateBookingWithBasicAuth(
        booking.id,
        { ...replacement, firstname: 'ShouldNotStick' },
        env.bookerUsername,
        'not-the-password',
      );

      expect(updated.status()).toBe(403);
      expect(updated.headers()['content-type']).toContain('text/plain');
      expect(await updated.text()).toBe('Forbidden');

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(fetched.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(booking.input);
    });

    await test.step('the demo admin basic credentials replace every field', async () => {
      const updated = await apiClient.updateBookingWithBasicAuth(
        booking.id,
        replacement,
        env.bookerUsername,
        env.bookerPassword,
      );

      expect(updated.status()).toBe(200);
      expect(updated.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(updated))).toEqual(replacement);

      const fetched = await apiClient.getBooking(booking.id);
      expect(fetched.status()).toBe(200);
      expect(fetched.headers()['content-type']).toContain('application/json');
      expect(parseAs(bookingSchema, await readJson(fetched))).toEqual(replacement);
    });
  });
});
